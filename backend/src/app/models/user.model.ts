import {getPool} from "../../config/db";
import Logger from '../../config/logger';
import {ResultSetHeader, RowDataPacket} from 'mysql2';
import { hash, compare } from '../services/passwords';
import rand_token from 'rand-token';
import {UnauthorizedError, NotFoundError} from '../services/errors';

const register = async (email: string, firstName: string,
                        lastName: string, password: string): Promise<number> => {
    Logger.info(`Register user ${firstName} ${lastName}`);
    const conn = await getPool().getConnection();
    const hashedPassword = await hash(password);
    try {
        const query = `insert into user (email, first_name, last_name, password)
                    values (?, ?, ?, ?)`;
        const [result] = await conn.query<ResultSetHeader>(query, [email, firstName,
            lastName, hashedPassword]);
        return result.insertId;
    } catch (err) {
        Logger.error(err);
        throw err;
    } finally {
        conn.release();
    }
};

const login = async (email: string, password: string)
    : Promise<object> => {
    Logger.info(`Login user ${email}`);
    const conn = await getPool().getConnection();
    const foundUsers = await getUserByEmail(email);
    if (foundUsers.length === 0) {
        throw new UnauthorizedError('Incorrect email');
    } else {
        const user = foundUsers[0];
        const isMatch = await compare(password, user.hashedPassword);
        if (! isMatch) {
            throw new UnauthorizedError('Incorrect password');
        } else {
            const token = rand_token.uid(32);
            const query = 'update user set auth_token = ? where id = ?';
            await conn.query<ResultSetHeader>(query, [token, user.id]);
            conn.release();
            return {
                "userId" : user.id,
                "token" : token
            };
        }
    }
};

const logout = async (token: string): Promise<void> => {
    Logger.info(`Log out user`);
    const conn = await getPool().getConnection();
    const activeUsers = await getActiveUser();
    if (activeUsers.length === 0) {
        conn.release();
        throw new UnauthorizedError('No active user found');
    } else {
        const user = activeUsers[0];
        if (user.authToken === token) {
            const query = 'update user set auth_token = NULL where id = ?';
            await conn.query<ResultSetHeader>(query, [user.id]);
        }
        conn.release();
        return;
    }
}

const getOne = async (id: number, token: string): Promise<object> => {
    Logger.info(`Getting user ${id}`);
    const foundUsers = await getUserById(id);
    if (foundUsers.length === 0) {
        throw new NotFoundError('No user found');
    } else {
        const user = foundUsers[0];
        if (user.authToken === token) {
            return {
                "email" : user.email,
                "firstName": user.firstName,
                "lastName": user.lastName
            }
        } else {
            return {
                "firstName": user.firstName,
                "lastName": user.lastName
            }
        }
    }
}

const update = async (id: number, email: string | null, firstName: string | null,
                      lastName: string | null, password: string | null, currentPassword: string | null)
    : Promise<void> => {
    Logger.info(`Updating user ${id}`);
    const editingUsers = await getUserById(id);
    if (editingUsers.length === 0) {
        throw new NotFoundError('User not found');
    }
    const editingUser = editingUsers[0];

    let updatingPassword = false;
    if (password && currentPassword) {
        updatingPassword = true;
        if (! await compare(currentPassword, editingUser.hashedPassword) ) {
            throw new UnauthorizedError('Incorrect current password');
        }
    }
    const updatingEmail = !!email;
    const updatingFirstName = !!firstName;
    const updatingLastName = !!lastName;

    const conn = await getPool().getConnection();
    try {
        let values = [];
        let fields = [];
        let hashedPassword = '';
        if ( updatingEmail ) {
            values.push(email);
            fields.push("email = ?");
        }
        if ( updatingFirstName ) {
            values.push(firstName);
            fields.push("first_name = ?");
        }
        if ( updatingLastName ) {
            values.push(lastName);
            fields.push("last_name = ?");
        }
        if (updatingPassword) {
            hashedPassword = await hash(password);
            values.push(hashedPassword);
            fields.push("password = ?");
        }
        values.push(id);
        const query = `update user set ${fields.join(', ')} where id = ?`;
        await conn.query<ResultSetHeader>(query, values);
    } catch (err) {
        Logger.error(err);
        throw err;
    } finally {
        conn.release();
    }
    return;
}

const getActiveUser = async (): Promise<User[]> => {
    Logger.info(`Getting active user`);
    const conn = await getPool().getConnection();
    const query = 'select * from user where auth_token is not null';
    const [ rows ] = await conn.query<RowDataPacket[]>(query);
    conn.release();
    return rows.map(row => ({
        id: row.id,
        email: row.email,
        firstName: row.first_name,
        lastName: row.last_name,
        hashedPassword: row.password,
        authToken: row.auth_token
    }));
}

const getUserByEmail = async (email: string)
    : Promise<User[]> => {
    Logger.info(`Get user by email ${email}`);
    const conn = await getPool().getConnection();
    const query = 'select * from user where email = ?';
    const [ rows ] = await conn.query<RowDataPacket[]>(query, [email]);
    conn.release();
    return rows.map(row => ({
        id: row.id,
        email: row.email,
        firstName: row.first_name,
        lastName: row.last_name,
        hashedPassword: row.password,
        authToken: row.auth_token
    }));
}

const getUserById = async (id: number)
    : Promise<User[]> => {
    Logger.info(`Get user by id ${id}`);
    const conn = await getPool().getConnection();
    const query = 'select * from user where id = ?';
    const [ rows ] = await conn.query<RowDataPacket[]>(query, [id]);
    conn.release();
    return rows.map(row => ({
        id: row.id,
        email: row.email,
        firstName: row.first_name,
        lastName: row.last_name,
        hashedPassword: row.password,
        authToken: row.auth_token
    }));
}

const getUserByToken = async (token: string) : Promise<User[]> => {
    Logger.info(`Get user by token`);
    const conn = await getPool().getConnection();
    const query = 'select * from user where auth_token = ?';
    const [ rows ] = await conn.query<RowDataPacket[]>(query, [token]);
    conn.release();
    return rows.map(row => ({
        id: row.id,
        email: row.email,
        firstName: row.first_name,
        lastName: row.last_name,
        hashedPassword: row.password,
        authToken: row.auth_token
    }))
}

export {register, login, logout, getOne, update, getActiveUser, getUserByEmail, getUserById,
getUserByToken};