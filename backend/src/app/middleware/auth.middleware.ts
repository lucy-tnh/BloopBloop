import {Request, Response, NextFunction} from "express";
import {getUserByToken} from "../models/user.model";

const authenticate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const authToken = req.header('X-Authorization');

    if (!authToken) {
        res.status(401).send("Unauthorized");
        return;
    }

    try {
        const foundUsers = await getUserByToken(authToken);
        if (foundUsers.length === 0) {
            res.status(401).send("Unauthorized");
            return;
        }

        const user = foundUsers[0];
        res.locals.authenticatedUserId = user.id;
        next();
    } catch (error) {
        res.status(500).send("Internal Server Error");
        return;
    }
}

const optionalAuthenticate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const authToken = req.header('X-Authorization');

    if (!authToken) {
        next();
        return;
    }

    try {
        const foundUsers = await getUserByToken(authToken);
        if (!foundUsers) {
            next();
            return;
        }

        const user = foundUsers[0];
        res.locals.authenticatedUserId = user.id;
        next();
    } catch (error) {
        res.status(500).send("Internal Server Error");
        return;
    }
}

export {authenticate, optionalAuthenticate};