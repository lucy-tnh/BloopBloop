import mysql from 'mysql2/promise';
import Logger from './logger';

const state: {pool: mysql.Pool} = {
    pool: null
};

const connect = async (): Promise<void> => {
    state.pool = mysql.createPool( {
        connectionLimit: 100,
        multipleStatements: true,
        host: process.env.SENG365_MYSQL_HOST,
        user: process.env.SENG365_MYSQL_USER,
        password: process.env.SENG365_MYSQL_PASSWORD,
        database: process.env.SENG365_MYSQL_DATABASE,
        port: parseInt(process.env.SENG365_MYSQL_PORT,10) || 3306,
        // uncomment below if using db1/db2
        ssl: {
            rejectUnauthorized: false
        }
    } );
    await state.pool.getConnection(); // Check connection
    Logger.info(`Successfully connected to database`)
    return
};

// technically typed : () => mysql.Pool
const getPool = () => {
    return state.pool;
};

export {connect, getPool}
