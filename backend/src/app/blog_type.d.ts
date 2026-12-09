type Blog = {
    id: number,
    title: string,
    description: string,
    creationDate: Date,
    series: string,
    image: string | null,
    creatorId: number,
    cityId: number
}

type BlogGetOne = {
    blogId: number,
    title: string,
    cityId: number,
    creationDate: Date,
    creatorId: number,
    creatorFirstName: string,
    creatorLastName: string,
    series: string | null,
    numReactions: number,
    categoryIds: number[],
    description: string,
    numberOfUniqueCommenters: number
}

type BlogList = {
    blogId: number,
    title: string,
    cityId: number,
    creatorId: number,
    creatorFirstName: string,
    creatorLastName: string,
    numReactions: number,
    categoryIds: number[],
    description: string,
    series: string | null,
    creationDate: Date
}

type BlogReaction = {
    userId: number,
    reaction: string
}

type BlogComment = {
    commentId: number,
    commenterId: number,
    comment: string,
    commenterFirstName: string,
    commenterLastName: string,
    timestamp: Date,
    parentId: number | null
}

type BlogSingleComment = {
    id: number,
    parentId: number | null
}

type Category = {
    categoryId: number,
    name: string
}

type City = {
    cityId: number,
    name: string
}