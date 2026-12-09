import Logger from "../../config/logger";
import {getPool} from "../../config/db";
import {ResultSetHeader, RowDataPacket} from 'mysql2';
import {ForbiddenError, NotFoundError} from '../services/errors';
import {getBlogById} from "../models/blog.model";
import {Reaction} from "./enums/reactions.enum";

const getReactions = async (id: number): Promise<BlogReaction[]> => {
    Logger.info(`Getting reactions for blog ${id}`);
    const conn = await getPool().getConnection();
    const foundBlogs = await getBlogById(id);
    if (foundBlogs.length === 0) {
        throw new NotFoundError("No blog found");
    }
    const query = 'select user_id, reaction from blog_reactions where blog_id = ?';
    const [ rows ] = await conn.query<RowDataPacket[]>(query, [id]);
    conn.release();
    return rows.map(row => ({
        userId: row.user_id,
        reaction: row.reaction
    }));
}

const react = async (id: number, reaction: Reaction,
                     reactorId: number): Promise<void> => {
    Logger.info(`Reacting to blog ${id}`);
    const conn = await getPool().getConnection();
    const foundBlogs = await getBlogById(id);
    if (foundBlogs.length === 0) {
        throw new NotFoundError("No blog found");
    }
    const reactingPost = foundBlogs[0];
    if (reactingPost.creatorId === reactorId) {
        throw new ForbiddenError("Cannot react to a blog you post");
    }

    const query = `insert into blog_reactions (blog_id, user_id, reaction)
                values (?, ?, ?)
                on duplicate key update reaction = values(reaction)`;
    await conn.query<ResultSetHeader>(query, [id, reactorId, reaction]);
    conn.release();
    return;
}

const unreact = async (id: number, reactorId: number): Promise<void> => {
    Logger.info(`Unreact to blog ${id}`);
    const conn = await getPool().getConnection();
    const foundBlogs = await getBlogById(id);
    if (foundBlogs.length === 0) {
        throw new NotFoundError("No blog found");
    }
    const reactionsOnBlog = await getReactionOfUserOnBlog(id, reactorId);
    if (reactionsOnBlog.length === 0) {
        throw new ForbiddenError("Cannot remove a non existing reaction");
    }

    const query = 'delete from blog_reactions where blog_id = ? and user_id = ?';
    await conn.query<ResultSetHeader>(query, [id, reactorId]);
    conn.release();
    return;
}

const getComments = async (id: number) : Promise<BlogComment[]> => {
    Logger.info(`Getting comments for blog ${id}`);
    const conn = await getPool().getConnection();
    const foundBlogs = await getBlogById(id);
    if (foundBlogs.length === 0) {
        throw new NotFoundError("No blog found");
    }

    const query = `select bc.id as commentId,
                    bc.user_id as commenterId,
                    bc.comment as comment,
                    u.first_name as commenterFirstName,
                    u.last_name as commenterLastName,
                    bc.timestamp as timestamp,
                    bc.parent_id as parentId
                from blog_comments bc
                join user u on bc.user_id = u.id
                where bc.blog_id = ?
                order by bc.timestamp desc`;
    const [ rows ] = await conn.query<RowDataPacket[]>(query, [id]);
    conn.release();
    return rows.map(row => ({
        commentId: row.commentId,
        commenterId: row.commenterId,
        comment: row.comment,
        commenterFirstName: row.commenterFirstName,
        commenterLastName: row.commenterLastName,
        timestamp: row.timestamp,
        parentId: row.parentId
    }));
}

const comment = async (id: number, reactorId: number, comment: string, parentId: number | null): Promise<void> => {
    Logger.info(`Comment on blog ${id}`);
    const conn = await getPool().getConnection();
    const foundBlogs = await getBlogById(id);
    if (foundBlogs.length === 0) {
        throw new NotFoundError("No blog found");
    }

    const parentComments = await getCommentById(parentId);
    if (parentComments.length > 0) {
        const parentComment = parentComments[0];
        if (parentComment.parentId !== null) {
            throw new ForbiddenError("Cannot reply to another reply");
        }
    }

    const query = `insert into blog_comments (blog_id, user_id, parent_id, comment)
                values (?, ?, ?, ?)`;
    await conn.query<ResultSetHeader>(query, [id, reactorId, parentId, comment]);
    conn.release();
    return;
}

const getReactionOfUserOnBlog = async (blogId: number, userId: number)
    : Promise<BlogReaction[]> => {
    Logger.info(`Getting reaction of user ${userId} on blog ${blogId}`);
    const conn = await getPool().getConnection();
    const query = 'select user_id, reaction from blog_reactions where blog_id = ? and user_id = ?';
    const [ rows ] = await conn.query<RowDataPacket[]>(query, [blogId, userId]);
    conn.release();
    return rows.map(row => ({
        userId: row.user_id,
        reaction: row.reaction
    }));
}

const getCommentById = async (id: number): Promise<BlogSingleComment[]> => {
    Logger.info(`Getting single comment ${id}`);
    const conn = await getPool().getConnection();
    const query = 'select id, parent_id from blog_comments where id = ?';
    const [ rows ] = await conn.query<RowDataPacket[]>(query, [id]);
    conn.release();
    return rows.map(row => ({
        id: row.id,
        parentId: row.parent_id
    }));
}

export {getReactions, react, unreact, getComments, comment};