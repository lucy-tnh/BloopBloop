import {getPool} from "../../config/db";
import Logger from '../../config/logger';
import {ResultSetHeader, RowDataPacket} from 'mysql2';
import {NotFoundError} from '../services/errors';
import fs from 'fs';
import path from 'path';

const getImage = async (id: number): Promise<Image> => {
    Logger.info(`Get image of user ${id}`);
    const conn = await getPool().getConnection();
    const query = 'select image_filename from user where id = ?';
    const [ rows ] = await conn.query<RowDataPacket[]>(query, [id]);
    conn.release();
    const images = rows.map(row => ({
        image: row.image_filename
    }));
    if (images.length === 0) {
        throw new NotFoundError("No user found");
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
                           mimeType: string): Promise<number> => {
    Logger.info(`Uploading image to user ${id}`);
    const conn = await getPool().getConnection();
    const selectQuery = 'select image_filename from user where id = ?';
    const [ rows ] = await conn.query<RowDataPacket[]>(selectQuery, [id]);
    const images = rows.map(row => ({
        image: row.image_filename
    }));
    if (images.length === 0) {
        throw new NotFoundError("No user found");
    }
    const foundImage = images[0];
    const extensions: Record<string, string> = {
        'image/png': '.png',
        'image/jpeg': '.jpg',
        'image/gif': '.gif'
    };
    const extension = extensions[mimeType];
    const filename = `user_${id}${extension}`;
    const imageDir = '../../../storage/default';
    await fs.promises.writeFile(path.join(__dirname, imageDir, filename), imageData);

    const postQuery = 'update user set image_filename = ? where id = ?';
    await conn.query<ResultSetHeader>(postQuery, [filename, id]);
    conn.release();

    return foundImage.image === null? 201 : 200;
}

const deleteImage = async (id: number): Promise<void> => {
    Logger.info(`Delete image from user ${id}`);
    const conn = await getPool().getConnection();
    const selectQuery = 'select image_filename from user where id = ?';
    const [ rows ] = await conn.query<RowDataPacket[]>(selectQuery, [id]);
    const images = rows.map(row => ({
        image: row.image_filename
    }));
    if (images.length === 0) {
        throw new NotFoundError("No user found");
    }
    const foundImage = images[0];
    if (foundImage.image === null) {
        throw new NotFoundError("No image found");
    }
    const query = 'update user set image_filename = null where id = ?';
    await conn.query<ResultSetHeader>(query, [id]);
    conn.release();
    return;
}

export {getImage, uploadImage, deleteImage};