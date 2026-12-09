import {Request, Response, RequestHandler} from "express";
import Logger from "../../config/logger";
import * as userImages from "../models/user.image.model";
import {NotFoundError} from "../services/errors";

const getImage: RequestHandler = async (req: Request, res: Response): Promise<void> => {
    if ( typeof req.params.id !== "string" ||
        ! (req.params.id && parseInt(req.params.id, 10)) ) {
        res.status(400).send("Invalid id");
        return;
    }

    const id = parseInt(req.params.id, 10);

    try {
        const image = await userImages.getImage(id);
        res.setHeader('Content-Type', image.mimeType);
        res.status(200).send(image.image);
        return;
    } catch (error) {
        Logger.error(error);
        if (error instanceof NotFoundError) {
            res.status(404).send("Not Found");
            return;
        }
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
        return;
    }
}

const setImage: RequestHandler = async (req: Request, res: Response): Promise<void> => {
    if ( typeof req.params.id !== "string" ||
        ! (req.params.id && parseInt(req.params.id, 10)) ) {
        res.status(400).send("Invalid id");
        return;
    }
    const id = parseInt(req.params.id, 10);

    if (id !== res.locals.authenticatedUserId) {
        res.status(403).send("Cannot change the image of another user");
        return;
    }

    const image = req.body;
    const mimeType = req.headers['content-type'];

    try {
        const statusCode = await userImages.uploadImage(id, image, mimeType);
        res.status(statusCode).send("Set image successful");
        return;
    } catch (error) {
        Logger.error(error);
        if (error instanceof NotFoundError) {
            res.status(404).send("No user found");
            return;
        }
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

const deleteImage: RequestHandler = async (req, res): Promise<void> => {
    if ( typeof req.params.id !== "string" ||
        ! (req.params.id && parseInt(req.params.id, 10)) ) {
        res.status(400).send("Invalid id");
        return;
    }
    const id = parseInt(req.params.id, 10);

    if (id !== res.locals.authenticatedUserId) {
        res.status(403).send("Cannot delete the image of another user");
        return;
    }

    try {
        await userImages.deleteImage(id);
        res.status(200).send("Delete image successful");
        return;
    } catch (error) {
        Logger.error(error);
        if (error instanceof NotFoundError) {
            res.status(404).send("Not found");
            return;
        }
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

export {getImage, setImage, deleteImage}
