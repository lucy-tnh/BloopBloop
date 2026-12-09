import Logger from "../../config/logger";
import {getPool} from "../../config/db";
import {ResultSetHeader, RowDataPacket} from 'mysql2';
import {ForbiddenError, NotFoundError, UnauthorizedError} from '../services/errors';
import * as users from '../models/user.model';
import {SortBy} from "./enums/sortby.enum";
import {start} from "node:repl";

const getSeries = async (creatorId: number): Promise<string[]> => {
    Logger.info(`Getting series of user ${creatorId}`);
    const foundUsers = await users.getUserById(creatorId);
    if (foundUsers.length === 0) {
        throw new NotFoundError('No user found');
    }

    const blogs = await getBlogsByCreatorId(creatorId);
    let series = new Set<string>();
    for (const blog of blogs) {
        if ( blog.series ) {
            series.add(blog.series);
        }
    }
    return Array.from(series);
}

const add = async (title: string, description: string,
                   categoryIds: number[], cityId: number, creatorId: number,
                   series?: string)
    : Promise<number> => {
    Logger.info(`Adding new blog ${title}`);
    const conn = await getPool().getConnection();
    const query = `insert into blog (title, description, creation_date, series, 
                  creator_id, city_id) values (?, ?, ?, ?, ?, ?)`;
    const [ result ] = await conn.query<ResultSetHeader>(query, [title, description,
        new Date(), series, creatorId, cityId]);
    await linkBlogToCategory(result.insertId, categoryIds);
    conn.release();
    return result.insertId;
}

const getOne = async (id: number): Promise<BlogGetOne[]> => {
    Logger.info(`Get blog ${id}`);
    const conn = await getPool().getConnection();
    const query = `select b.id as blogId,
                    b.title as title,
                    b.city_id as cityId,
                    b.creator_id as creatorId,
                    u.first_name as creatorFirstName,
                    u.last_name as creatorLastName,
                    count(distinct br.id) as numReactions,
                    group_concat(distinct bc.category_id
                        order by bc.category_id
                        separator ',') as categoryIds,
                    b.series as series,
                    b.creation_date as creationDate,
                    b.description as description,
                    count(distinct bc2.user_id) as numberOfUniqueCommenters
                from blog b
                join user u 
                    on u.id = b.creator_id
                left join blog_reactions br
                    on br.blog_id = b.id
                left join blog_categories bc
                    on bc.blog_id = b.id
                left join blog_comments bc2
                    on bc2.blog_id = b.id
                where b.id = ?
                group by
                    b.id, b.title, b.city_id, b.creator_id,
                    u.first_name, u.last_name,
                    b.series, b.creation_date, b.description`;
    const [ rows ] = await conn.query<RowDataPacket[]>(query, id);
    conn.release();
    return rows.map(row => ({
        blogId: row.blogId,
        title: row.title,
        cityId: row.cityId,
        creationDate: row.creationDate,
        creatorId: row.creatorId,
        creatorFirstName: row.creatorFirstName,
        creatorLastName: row.creatorLastName,
        series: row.series,
        numReactions: row.numReactions,
        categoryIds: row.categoryIds.split(',').map(Number),
        description: row.description,
        numberOfUniqueCommenters: row.numberOfUniqueCommenters
    }));
}

const getAll = async (startIndex: number = 0,
                      count?: number, q?: string, categoryIds?: number[],
                      cityIds?: number[], numReactions: number = 0,
                      creatorId?: number, sortBy: SortBy = SortBy.CREATED_DESC,
                      interactedByMe?: boolean, meUserId?: number)
    : Promise<{ blogs: BlogList[], count: number}> => {
    Logger.info(`Get all blogs`);
    const conn = await getPool().getConnection();
    try {
        const values = [];
        let query = `select b.id as blog_id,
                                b.title,
                                b.city_id,
                                b.creator_id,
                                u.first_name as creator_first_name,
                                u.last_name as creator_last_name,
                                b.series,
                                b.creation_date,
                                count(distinct br.id) as num_reactions,
                                group_concat(distinct bcat.category_id order by bcat.category_id asc) as category_ids
                            from blog b
                            join user u on u.id = b.creator_id
                            left join blog_reactions br on br.blog_id = b.id
                            left join blog_categories bcat on bcat.blog_id = b.id`;

        if (interactedByMe) {
            query += ` left join blog_reactions br_me on br_me.blog_id = b.id
                        and br_me.user_id = ?
                    left join blog_comments bc_me on bc_me.blog_id = b.id
                        and bc_me.user_id = ?`;
            values.push(meUserId, meUserId);
        }

        const where = [];
        if (categoryIds && categoryIds.length > 0) {
            where.push(`b.id in (
                        select blog_id from blog_categories
                        where category_id in (${categoryIds.map(() =>
                                                '?').join(',')}))`);
            values.push(...categoryIds);
        }

        if (q) {
            where.push(`(b.title like ? or b.description like ?)`);
            values.push(`%${q}%`, `%${q}%`);
        }

        if (cityIds && cityIds.length > 0) {
            where.push(`b.city_id in (${cityIds.map(() => '?').join(',')})`);
            values.push(...cityIds);
        }

        if (creatorId) {
            where.push(`b.creator_id = ?`);
            values.push(creatorId);
        }

        if (where.length > 0) {
            query += ` where ` + where.join(' and ');
        }

        query += ` group by b.id`;
        const having = [];
        if (numReactions > 0) {
            having.push(`num_reactions >= ?`);
            values.push(numReactions);
        }

        if (meUserId) {
            having.push(`(count(distinct br_me.id) > 0 or
                                count(distinct bc_me.id) > 0)`);
        }

        if (having.length > 0) {
            query += ` having ` + having.join(' and ');
        }

        query += ` order by ${sortBy}`;

        const countQuery = `select count(*) as total from (${query}) as subquery`;
        const [ countRows ] = await conn.query<RowDataPacket[]>(countQuery, values);
        const total = countRows[0].total;

        query += ' limit ?';
        values.push(count !== undefined ? count : 999999999);

        query += ` offset ?`;
        values .push(startIndex);

        const [ rows ] = await conn.query<RowDataPacket[]>(query, values);
        const blogs = rows.map(row => ({
            blogId: row.blog_id,
            title: row.title,
            cityId: row.city_id,
            creatorId: row.creator_id,
            creatorFirstName: row.creator_first_name,
            creatorLastName: row.creator_last_name,
            numReactions: row.num_reactions,
            categoryIds: row.category_ids ? row.category_ids.split(',').map(Number) : [],
            series: row.series,
            creationDate: row.creation_date,
        })) as BlogList[];

        return { blogs, count: total };
    } finally {
        conn.release();
    }
}

const update = async (creatorId: number, id: number, title: string | null,
                      description: string | null, categoryIds: number[] | null,
                      cityId: number | null, series: string | null)
    : Promise<void> => {
    Logger.info(`Updating blog ${id}`);
    const conn = await getPool().getConnection();
    const editingBlogs = await getBlogById(id);
    if (editingBlogs.length === 0) {
        throw new NotFoundError('No blog found');
    }
    const editingBlog = editingBlogs[0];
    if (creatorId !== editingBlog.creatorId) {
        throw new UnauthorizedError("Only the creator of a blog may change it");
    }

    if (series && editingBlog.series !== null) {
        throw new ForbiddenError("Series of blog is set and can't be changed");
    }

    const updatingTitle = !!title;
    const updatingDescription = !!description;
    const updatingCityId = !!cityId;
    const updatingCategoryIds = !!categoryIds;
    const updatingSeries = !!series;

    try {
        let values = [];
        let fields = [];
        if ( updatingTitle ) {
            values.push(title);
            fields.push("title = ?");
        }
        if ( updatingDescription ) {
            values.push(description);
            fields.push("description = ?");
        }
        if ( updatingCityId ) {
            values.push(cityId);
            fields.push("city_id = ?");
        }
        if ( updatingSeries ) {
            values.push(series);
            fields.push("series = ?");
        }
        values.push(id);
        const query = `update blog set ${fields.join(',')} where id = ?`;
        await conn.query<ResultSetHeader>(query, values);

        if ( updatingCategoryIds ) {
            await deleteCategoriesOfBlog(id);
            await linkBlogToCategory(id, categoryIds);
        }
    } catch (err) {
        Logger.error(err);
        throw err;
    } finally {
        conn.release();
    }
    return;
}

const deleteBlog = async (id: number, creatorId: number): Promise<void> => {
    Logger.info(`Delete blog ${id}`);
    const conn = await getPool().getConnection();
    if ( await checkBlogHasComments(id)) {
        throw new ForbiddenError("Can't delete blog with comments");
    }

    const editingBlogs = await getBlogById(id);
    if (editingBlogs.length === 0) {
        throw new NotFoundError('No blog found');
    }

    const editingBlog = editingBlogs[0];
    if (creatorId !== editingBlog.creatorId) {
        throw new UnauthorizedError("Only the creator of a blog may delete it");
    }

    try {
        const query = 'delete from blog where id = ?';
        await conn.query<ResultSetHeader>(query, id);
    } catch (err) {
        Logger.error(err);
        throw err;
    } finally {
        conn.release();
    }
    return;
}

const getCategories = async (): Promise<Category[]> => {
    Logger.info(`Getting all categories`);
    const conn = await getPool().getConnection();
    const query = 'select * from category order by name asc';
    const [ rows ] = await conn.query<RowDataPacket[]>(query);
    return rows.map(row => ({
        categoryId: row.id,
        name: row.name
    }));
}

const getCities = async (): Promise<City[]> => {
    Logger.info(`Getting all cities`);
    const conn = await getPool().getConnection();
    const query = 'select * from city order by name asc';
    const [ rows ] = await conn.query<RowDataPacket[]>(query);
    return rows.map(row => ({
        cityId: row.id,
        name: row.name
    }));
}

const getBlogById = async (id: number): Promise<Blog[]> => {
    Logger.info(`Get blog ${id}`);
    const conn = await getPool().getConnection();
    const query = 'select * from blog where id = ?';
    const [ rows ] = await conn.query<RowDataPacket[]>(query, [id]);
    conn.release();
    return rows.map(row => ({
        id: row.id,
        title: row.title,
        description: row.description,
        creationDate: row.creation_date,
        series: row.series,
        image: row.image,
        creatorId: row.creator_id,
        cityId: row.city_id
    }));
}

const getBlogsByCreatorId = async (creatorId: number): Promise<Blog[]> => {
    Logger.info(`Getting blogs by creator ${creatorId}`);
    const conn = await getPool().getConnection();
    const query = 'select * from blog where creator_id = ?';
    const [ rows ] = await conn.query<RowDataPacket[]>(query, [creatorId]);
    conn.release();
    return rows.map(row => ({
        id: row.id,
        title: row.title,
        description: row.description,
        creationDate: row.creation_date,
        series: row.series,
        image: row.image,
        creatorId: row.creator_id,
        cityId: row.city_id
    }));
}

const getExistedSeries = async (): Promise<string[]> => {
    Logger.info(`Getting all existed series`);
    const conn  = await getPool().getConnection();
    const query = 'select distinct series from blog where series is not null';
    const [ rows ] = await conn.query<RowDataPacket[]>(query);
    conn.release();
    return rows.map(row => row.series);
}

const checkBlogHasComments = async (id: number): Promise<boolean> => {
    Logger.info(`Checking if blog ${id} has comments`);
    const conn = await getPool().getConnection();
    const query = 'select exists(select 1 from blog_comments where blog_id = ?)';
    const [[{ exists }]] = await conn.query<RowDataPacket[]>(query, [id]);
    conn.release();
    return exists === 1;
}

const checkCityExists = async (cityId: number)
    : Promise<boolean> => {
    Logger.info(`Checking if city ${cityId} exists`);
    const conn = await getPool().getConnection();
    const query = 'select id from city';
    const [ rows ] = await conn.query<RowDataPacket[]>(query);
    conn.release();
    const cities =  rows.map(row => row.id);
    return cities.includes(cityId);
}

const checkCategoriesExist = async (categoryIds: number[]): Promise<boolean> => {
    Logger.info("Getting categories");
    const conn = await getPool().getConnection();
    const query = 'select id from category';
    const [ rows ] = await conn.query<RowDataPacket[]>(query);
    conn.release();
    const categories = rows.map(row => row.id);
    for (const category of categoryIds) {
        if (! categories.includes(category)) {
            return false;
        }
    }
    return true;
}

const linkBlogToCategory = async (blogId: number,
                                  categoryIds: number[]): Promise<void> => {
    Logger.info(`Linking blog ${blogId}`);
    const conn = await getPool().getConnection();
    for (const categoryId of categoryIds) {
        const query = 'insert into blog_categories (blog_id, category_id) values (?, ?)';
        await conn.query<ResultSetHeader>(query, [blogId, categoryId]);
    }
    conn.release();
    return;
}

const deleteCategoriesOfBlog = async (id: number): Promise<void> => {
    Logger.info(`Deleted categories of blog ${id}`);
    const conn = await getPool().getConnection();
    const query = 'delete from blog_categories where blog_id = ?';
    const [ result ] = await conn.query<ResultSetHeader>(query, [id]);
    conn.release();
}

export {getSeries, add, update, getOne, getCategories, getExistedSeries, deleteBlog,
    getCities, checkCityExists, checkCategoriesExist, getBlogById, getAll};