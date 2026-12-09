import {RequestHandler, Request, Response} from "express";
import Logger from "../../config/logger";
import * as blogs from "../models/blog.model";
import {ForbiddenError, NotFoundError, UnauthorizedError} from "../services/errors";
import {validate} from "../services/validator";
import * as schemas from "../resources/schemas.json";
import {SortBy} from "../models/enums/sortby.enum";
import {getUserByToken} from "../models/user.model";

export const getAllBlogs: RequestHandler = async (req: Request, res: Response): Promise<void> => {
    const startIndex = req.query.startIndex ? parseInt(req.query.startIndex as string, 10) : 0;
    const count = req.query.count ? parseInt(req.query.count as string, 10) : undefined;
    const q = req.query.q as string | undefined;
    const rawCategoryIds = req.query.categoryIds;
    const categoryIds = rawCategoryIds
        ? (Array.isArray(rawCategoryIds) ? rawCategoryIds : [rawCategoryIds as string]).map(Number)
        : undefined;

    const rawCityIds = req.query.cityIds;
    const cityIds = rawCityIds
        ? (Array.isArray(rawCityIds) ? rawCityIds : [rawCityIds as string]).map(Number)
        : undefined;

    if (categoryIds && categoryIds.length > 0) {
        const allCategories = await blogs.getCategories();
        const validIds = allCategories.map(c => c.categoryId);
        if (categoryIds.some(id => !validIds.includes(id))) {
            res.status(400).send("Invalid categoryIds");
            return;
        }
    }

    if (cityIds && cityIds.length > 0) {
        const allCities = await blogs.getCities();
        const validIds = allCities.map(c => c.cityId);
        if (cityIds.some(id => !validIds.includes(id))) {
            res.status(400).send("Invalid cityIds");
            return;
        }
    }

    const numReactions = req.query.numReactions ? parseInt(req.query.numReactions as string, 10) : 0;
    const creatorId = req.query.creatorId ? parseInt(req.query.creatorId as string, 10) : undefined;
    const sortBy = req.query.sortBy as string | undefined;

    if (sortBy && !(sortBy in SortBy)) {
        res.status(400).send("Invalid sortBy");
        return;
    }

    const sortByEnum = sortBy && sortBy in SortBy
        ? SortBy[sortBy as keyof typeof SortBy]
        : SortBy.CREATED_DESC;
    const interactedByMe = req.query.interactedByMe as string === 'true';
    let authenticatedUserId: number | undefined = undefined;

    if (interactedByMe) {
        const authToken = req.headers['x-authorization'] as string | undefined;
        if (!authToken) {
            res.status(401).send("Unauthorized");
            return;
        }
        const users = await getUserByToken(authToken);
        if (users.length === 0) {
            res.status(401).send("Unauthorized");
            return;
        }
        authenticatedUserId = users[0].id;
    }

    if (isNaN(startIndex) || startIndex < 0) {
        res.status(400).send("Invalid startIndex");
        return;
    }

    if (count !== undefined && (isNaN(count) || count < 0)) {
        res.status(400).send("Invalid count");
        return;
    }

    if (isNaN(numReactions) || numReactions < 0) {
        res.status(400).send("Invalid numReactions");
        return;
    }

    if (categoryIds && categoryIds.some(isNaN)) {
        res.status(400).send("Invalid categoryIds");
        return;
    }

    if (cityIds && cityIds.some(isNaN)) {
        res.status(400).send("Invalid cityIds");
        return;
    }

    if (req.query.creatorId !== undefined) {
        const parsedCreatorId = parseInt(req.query.creatorId as string, 10);
        if (isNaN(parsedCreatorId) || parsedCreatorId <= 0) {
            res.status(400).send("Invalid creatorId");
            return;
        }
    }

    try {
        const result = await blogs.getAll(
            startIndex,
            count,
            q,
            categoryIds,
            cityIds,
            numReactions,
            creatorId,
            sortByEnum,
            interactedByMe,
            authenticatedUserId
        );
        res.status(200).send(result);
        return;
    } catch (error) {
        Logger.error(error);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

export const getBlog: RequestHandler = async (req: Request, res: Response) => {
    if ( typeof req.params.id !== "string" ||
        ! (req.params.id && parseInt(req.params.id, 10)) ) {
        res.status(400).send("Invalid id");
        return;
    }

    const id = parseInt(req.params.id, 10);

    try {
        const foundBlogs = await blogs.getOne(id);
        if (foundBlogs.length === 0) {
            res.status(404).send("No blog found");
            return;
        }
        res.status(200).send(foundBlogs[0]);
        return;
    } catch (error) {
        Logger.error(error);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

export const addBlog: RequestHandler = async (req: Request, res: Response) : Promise<void> => {
    const validation = await validate(schemas.blog_post, req.body);
    if ( validation !== true ) {
        res.status(400).send("Invalid data");
        return;
    }

    const title = req.body.title;
    const description = req.body.description;
    const series = req.body.series;
    const cityId = req.body.cityId;
    const categoryIds = req.body.categoryIds;
    const creatorId = res.locals.authenticatedUserId;

    const existedSeries = await blogs.getExistedSeries();
    const mySeries = await blogs.getSeries(creatorId);

    if (series && existedSeries.includes(series) && ! mySeries.includes(series)) {
        res.status(403).send("Another user has already used this series");
        return;
    }

    if (! await blogs.checkCityExists(cityId)) {
        res.status(400).send("Invalid city id");
        return;
    }

    if (! await blogs.checkCategoriesExist(categoryIds)) {
        res.status(400).send("Invalid category id");
        return;
    }

    try {
        const blogId = await blogs.add(title, description, categoryIds, cityId,
            creatorId, series);
        res.status(201).send({"blogId" : blogId});
        return;
    } catch (error) {
        Logger.error(error);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

export const updateBlog: RequestHandler = async (req, res) => {
    if ( typeof req.params.id !== "string" ||
        ! (req.params.id && parseInt(req.params.id, 10)) ) {
        res.status(400).send("Invalid id");
        return;
    }

    const validation = await validate(schemas.blog_patch, req.body);
    if ( validation !== true ) {
        res.status(400).send("Invalid data");
        return;
    }

    const creatorId = res.locals.authenticatedUserId;
    const id = parseInt(req.params.id, 10);
    const title = req.body.title;
    const description = req.body.description;
    const cityId = req.body.cityId;
    const categoryIds = req.body.categoryIds;
    const series = req.body.series;

    if (cityId && ! await blogs.checkCityExists(cityId)) {
        res.status(400).send("Invalid city id");
        return;
    }

    if (categoryIds && ! await blogs.checkCategoriesExist(categoryIds)) {
        res.status(400).send("Invalid category id");
        return;
    }

    try {
        await blogs.update(creatorId, id, title, description, categoryIds, cityId, series);
        res.status(200).send("Blog updated successfully");
        return;
    } catch (error) {
        Logger.error(error);
        if (error instanceof NotFoundError) {
            res.status(404).send("No blog found");
            return;
        }
        if (error instanceof UnauthorizedError) {
            res.status(403).send("Only the creator of a blog may change it");
            return;
        }
        if (error instanceof ForbiddenError) {
            res.status(403).send("Series of blog is set and can't be changed");
            return;
        }
        console.log(error);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

export const deleteBlog: RequestHandler = async (req, res) => {
    if ( typeof req.params.id !== "string" ||
        ! (req.params.id && parseInt(req.params.id, 10)) ) {
        res.status(400).send("Invalid id");
        return;
    }

    const creatorId = res.locals.authenticatedUserId;
    const id = parseInt(req.params.id, 10);

    try {
        await blogs.deleteBlog(id, creatorId);
        res.status(200).send("Blog deleted successfully");
        return;
    } catch (error) {
        Logger.error(error);
        if (error instanceof NotFoundError) {
            res.status(404).send("No blog found");
            return;
        }
        if (error instanceof ForbiddenError) {
            res.status(403).send("Can not delete a blog with one or more comments");
            return;
        }
        if (error instanceof UnauthorizedError) {
            res.status(403).send("Only the creator of a blog may delete it");
            return;
        }
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

export const getCategories: RequestHandler = async(req, res): Promise<void> => {
    try {
        const categories = await blogs.getCategories();
        res.status(200).send(categories);
        return;
    } catch (error) {
        Logger.error(error);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

export const getCities: RequestHandler = async(req, res): Promise<void> => {
    try {
        const cities = await blogs.getCities();
        res.status(200).send(cities);
        return;
    } catch (error) {
        Logger.error(error);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

export const getSeries: RequestHandler = async (req: Request, res: Response): Promise<void> => {
    if ( typeof req.params.id !== "string" ||
        ! (req.params.id && parseInt(req.params.id, 10)) ) {
        res.status(400).send("Invalid id");
        return;
    }

    try {
        const creatorId = parseInt(req.params.id, 10);
        const series = await blogs.getSeries(creatorId);
        res.status(200).send(series);
        return;
    } catch (error) {
        Logger.error(error);
        if ( error instanceof NotFoundError ) {
            res.status(404).send("No user found");
            return;
        }
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
        return;
    }
}