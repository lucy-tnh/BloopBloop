import Logger from "../../config/logger";
import {RequestHandler} from "express";
import * as blogImages from "../models/blog.image.model";
import {NotFoundError, ForbiddenError, UnauthorizedError} from "../services/errors";

export const getBlogImage: RequestHandler = async (req, res): Promise<void> => {
    if ( typeof req.params.id !== "string" ||
        ! (req.params.id && parseInt(req.params.id, 10)) ) {
        res.status(400).send("Invalid id");
        return;
    }

    const id = parseInt(req.params.id, 10);

    try {
        const image = await blogImages.getImage(id);
        res.status(200).contentType(image.mimeType).send(image.image);
        return;
    } catch (error) {
        Logger.error(error);
        if (error instanceof NotFoundError) {
            res.status(404).send("Not found");
            return;
        }
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
        return;
    }
}

export const setBlogImage: RequestHandler = async (req, res): Promise<void> => {
    if ( typeof req.params.id !== "string" ||
        ! (req.params.id && parseInt(req.params.id, 10)) ) {
        res.status(400).send("Invalid id");
        return;
    }
    const id = parseInt(req.params.id, 10);
    const creatorId = res.locals.authenticatedUserId;
    const image = req.body;
    const mimeType = req.headers['content-type'];

    try {
        const statusCode = await blogImages.uploadImage(id, image, mimeType, creatorId);
        res.status(statusCode).send("Set image successful")
        return;
    } catch (error) {
        Logger.error(error);
        if (error instanceof NotFoundError) {
            res.status(404).send("No blog found");
            return;
        }
        if (error instanceof ForbiddenError) {
            res.status(403).send("Only the creator of a blog can change the hero image");
            return;
        }
        if (error instanceof UnauthorizedError) {
            res.status(400).send("Invalid mime type");
            return;
        }
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
        return;
    }
}
