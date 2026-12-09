import {RequestHandler, Request, Response} from "express";
import Logger from '../../config/logger';
import * as users from '../models/user.model';
import {validate} from "../services/validator";
import * as schemas from "../resources/schemas.json";
import {QueryError} from "mysql2";
import {UnauthorizedError, ForbiddenError, NotFoundError} from "../services/errors";

const register: RequestHandler = async (req: Request, res: Response): Promise<void> => {
    const validation = await validate(schemas.user_register, req.body);
    if ( validation !== true ) {
        res.status(400).send("Invalid data");
        return;
    }

    const email = req.body.email;
    const firstName = req.body.firstName;
    const lastName = req.body.lastName;
    const password = req.body.password;

    try {
        const insertId = await users.register( email, firstName, lastName, password );
        res.status(201).send({"userId": insertId});
        return;

    } catch (error) {
        Logger.error(error);
        if ((error as QueryError).code === 'ER_DUP_ENTRY') {
            res.status(403).send("Email already in use")
            return;
        } else {
            res.status(500).send(error.message);
            return;
        }
    }
}

const login: RequestHandler = async (req: Request, res: Response):Promise<void> => {
    const validation = await validate(schemas.user_login, req.body);
    if ( validation !== true ) {
        res.status(400).send("Invalid data")
        return;
    }

    const email = req.body.email;
    const password = req.body.password;

    try {
        const loginUser = await users.login( email, password );
        res.status(200).send(loginUser);
        return;
    } catch (error) {
        Logger.error(error);
        if (error instanceof UnauthorizedError) {
            res.status(401).send("Incorrect email or password");
            return;
        }
        res.status(500).send("Internal Server Error");
        return;
    }
}

const logout: RequestHandler = async (req: Request, res: Response): Promise<void> => {
    const token = req.header('X-Authorization');

    try {
        await users.logout(token);
        res.status(200).send("Logout successful");
        return;
    } catch (error) {
        Logger.error(error);
        if (error instanceof UnauthorizedError) {
            res.status(401).send("No active user found");
            return;
        }
        res.status(500).send("Internal Server Error");
        return;
    }
}

const view: RequestHandler = async (req: Request, res: Response): Promise<void> => {
    if ( typeof req.params.id !== "string" ||
        ! (req.params.id && parseInt(req.params.id, 10)) ) {
        res.status(400).send("Invalid id");
        return;
    }

    const id = parseInt(req.params.id, 10);
    const token = req.header('X-Authorization');

    try {
        const user = await users.getOne(id, token);
        res.status(200).send(user);
        return;
    } catch (error) {
        Logger.error(error);
        if (error instanceof NotFoundError) {
            res.status(404).send("No user found");
            return;
        }
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
        return;
    }
}

const update: RequestHandler = async (req: Request, res: Response): Promise<void> => {
    if ( typeof req.params.id !== "string" ||
        ! (req.params.id && parseInt(req.params.id, 10)) ) {
        res.status(400).send("Invalid id");
        return;
    }

    const validation = await validate(schemas.user_edit, req.body);
    if ( validation !== true ) {
        res.status(400).send("Invalid data");
        return;
    }

    const id = parseInt(req.params.id, 10);
    const email = req.body.email;
    const firstName = req.body.firstName;
    const lastName = req.body.lastName;
    const password = req.body.password;
    const currentPassword = req.body.currentPassword;

    if (password && currentPassword && password === currentPassword) {
        res.status(403).send("New password must not be the same as current password");
        return;
    }

    try {
        await users.update(id, email, firstName, lastName, password, currentPassword);
        res.status(200).send("User updated successfully");
        return;
    } catch (error) {
        Logger.error(error);
        if (error instanceof NotFoundError) {
            res.status(404).send("User not found");
            return;
        }

        if (error instanceof UnauthorizedError) {
            res.status(401).send("User authentication failed");
            return;
        }

        if (error instanceof ForbiddenError) {
            res.status(403).send("Not allowed to edit another user");
            return;
        }

        if ((error as QueryError).code === 'ER_DUP_ENTRY') {
            res.status(403).send("Email already in use")
            return;
        }

        res.statusMessage = "Internal Server Error";
        res.status(500).send();
        return;
    }
}

export {register, login, logout, view, update}
