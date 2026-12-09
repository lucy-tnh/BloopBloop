import {getPool} from "../../config/db";
import Logger from '../../config/logger';
import {ResultSetHeader, RowDataPacket} from 'mysql2';
import {UnauthorizedError, ForbiddenError, NotFoundError} from '../services/errors';
import fs from 'fs';
import path from 'path';
import {query} from "winston";

const getImage = async (id: number): Promise<Image> => {
    Logger.info(`Get image of blog ${id}`);
    const conn = await getPool().getConnection();
    const query = 'select image_filename from blog where id = ?';
    const [ rows ] = await conn.query<RowDataPacket[]>(query, [id]);
    conn.release();
    const images = rows.map(row => ({
        image: row.image_filename
    }));
    if (images.length === 0) {
        throw new NotFoundError("No blog found");
    }
    const foundImage = images[0];
    if (foundImage.image === null) {
        throw new NotFoundError("No image found");
    }
    const mimeTypes: Record<string, string> = {
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.gif': 'image/gif'
    };
    const extension = path.extname(foundImage.image).toLowerCase();
    const mimeType = mimeTypes[extension];
    const imageDir = '../../../storage/default';
    const image = await fs.promises.readFile(path.join(__dirname, imageDir,
        foundImage.image));
    return {
        image: image,
        mimeType: mimeType
    };
}

const uploadImage = async (id: number, imageData: Buffer,
                           mimeType: string, creatorId: number): Promise<number> => {
    Logger.info(`Upload image of blog ${id}`);
    const conn = await getPool().getConnection();
    const selectQuery = 'select creator_id, image_filename from blog where id = ?';
    const [ rows ] = await conn.query<RowDataPacket[]>(selectQuery, [id]);
    const images = rows.map(row => ({
        creatorId: row.creator_id,
        image: row.image_filename
    }));
    if (images.length === 0) {
        throw new NotFoundError("No blog found");
    }
    const foundImage = images[0];
    if (foundImage.creatorId !== creatorId) {
        throw new ForbiddenError("Only the creator of a blog can change the hero image");
    }
    const extensions: Record<string, string> = {
        'image/png': '.png',
        'image/jpeg': '.jpg',
        'image/gif': '.gif'
    };
    if (! Object.keys(extensions).includes(mimeType)) {
        throw new UnauthorizedError("Invalid mime type");
    }
    const extension = extensions[mimeType];
    const filename = `blog_${id}${extension}`;
    const imageDir = '../../../storage/default';
    await fs.promises.writeFile(path.join(__dirname, imageDir, filename), imageData);

    const postQuery = 'update blog set image_filename = ? where id = ?';
    await conn.query<ResultSetHeader>(postQuery, [filename, id]);
    conn.release();

    return foundImage.image === null? 201 : 200;
}

export {getImage, uploadImage};