export type Blog = {
    blogId: number;
    title: string;
    cityId: number;
    categoryIds: number[];
    numReactions: number;
    creatorId: number;
    creationDate: string;
    creatorFirstName: string;
    creatorLastName: string;
    series: string | null;
}

export type BlogFull = Blog & {
    description: string;
    numberOfUniqueCommenters: number;
}

export type BlogQuery = {
    q: string;
    startIndex: string;
    count: string;
    cityIds: string | string[];
    categoryIds: string | string[];
    creatorId: string;
    sortBy: string;
    interactedByMe: string;
    numReactions: string;
}

export type BlogReturn = {
    count: number;
    blogs: Blog[];
}

export type Category = {
    categoryId: number;
    name: string;
}

export type City = {
    cityId: number;
    name: string;
}

export type BlogComment = {
    commentId: number;
    comment: string;
    commenterId: number;
    commenterFirstName: string;
    commenterLastName: string;
    timestamp: string;
    parentId: number;
}

export type BlogReaction = {
    userId: number,
    reaction: string
}
