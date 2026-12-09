import Logger from "../../config/logger";
import {Request, Response, RequestHandler} from "express";
import * as interactions from "../models/blog.interaction.model";
import {ForbiddenError, NotFoundError} from "../services/errors";
import {Reaction} from "../models/enums/reactions.enum";

export const getAllBlogReactions: RequestHandler = async (req: Request, res: Response) : Promise<void> => {
    if ( typeof req.params.id !== "string" ||
        ! (req.params.id && parseInt(req.params.id, 10)) ) {
        res.status(400).send("Invalid id");
        return;
    }
    const id = parseInt(req.params.id, 10);

    try {
        const reactions = await interactions.getReactions(id);
        res.status(200).send(reactions);
        return;
    } catch (error) {
        Logger.error(error);
        if (error instanceof NotFoundError) {
            res.status(404).send("No blog found");
            return;
        }
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
        return;
    }
}

export const reactToBlog: RequestHandler = async (req: Request, res: Response) : Promise<void> => {
    if ( typeof req.params.id !== "string" ||
        ! (req.params.id && parseInt(req.params.id, 10)) ) {
        res.status(400).send("Invalid id");
        return;
    }
    const id = parseInt(req.params.id, 10);
    const reaction = req.body.reaction as Reaction;

    if (! Object.values(Reaction).includes(reaction)) {
        res.status(400).send("Invalid reaction");
        return;
    }

    const reactorId = res.locals.authenticatedUserId;

    try {
        await interactions.react(id, reaction, reactorId);
        res.status(200).send("React to blog successful");
        return;
    } catch (error) {
        Logger.error(error);
        if (error instanceof NotFoundError) {
            res.status(404).send("No blog found");
            return;
        }
        if (error instanceof ForbiddenError) {
            res.status(403).send("Cannot react to a blog you post");
            return;
        }
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
        return;
    }
}

export const deleteReactionFromBlog: RequestHandler = async (req: Request, res: Response): Promise<void> => {
    if ( typeof req.params.id !== "string" ||
        ! (req.params.id && parseInt(req.params.id, 10)) ) {
        res.status(400).send("Invalid id");
        return;
    }
    const id = parseInt(req.params.id, 10);
    const reactorId = res.locals.authenticatedUserId;

    try {
        await interactions.unreact(id, reactorId);
        res.status(200).send("Unreact to blog successful");
        return;
    } catch (error) {
        Logger.error(error);
        if (error instanceof NotFoundError) {
            res.status(404).send("No blog found");
            return;
        }
        if (error instanceof ForbiddenError) {
            res.status(403).send("Cannot remove a non existing reaction");
            return;
        }
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
        return;
    }
}

export const getAllBlogComments: RequestHandler = async (req: Request, res: Response): Promise<void> => {
    if ( typeof req.params.id !== "string" ||
        ! (req.params.id && parseInt(req.params.id, 10)) ) {
        res.status(400).send("Invalid id");
        return;
    }
    const id = parseInt(req.params.id, 10);

    try {
        const comments = await interactions.getComments(id);
        res.status(200).send(comments);
        return;
    } catch (error) {
        Logger.error(error);
        if (error instanceof NotFoundError) {
            res.status(404).send("No blog found");
            return;
        }
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
        return;
    }
}

export const addCommentToBlog: RequestHandler = async (req: Request, res: Response): Promise<void> => {
    if ( typeof req.params.id !== "string" ||
        ! (req.params.id && parseInt(req.params.id, 10)) ) {
        res.status(400).send("Invalid id");
        return;
    }

    if ( req.body.comment === "") {
        res.status(400).send("Empty comment");
        return;
    }

    const id = parseInt(req.params.id, 10);
    const reactorId = res.locals.authenticatedUserId;
    const comment = req.body.comment;
    const parentId = req.body.parentId;

    try {
        await interactions.comment(id, reactorId, comment, parentId);
        res.status(201).send("Comment to blog successful");
        return;
    } catch (error) {
        Logger.error(error);
        if (error instanceof NotFoundError) {
            res.status(404).send("No blog found");
            return;
        }
        if (error instanceof ForbiddenError) {
            res.status(403).send("Cannot reply to another reply");
            return;
        }
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
        return;
    }
}
