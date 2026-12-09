type User = {
    id: number,
    email: string,
    firstName: string,
    lastName: string,
    hashedPassword: string,
    authToken: string | null
}

type Image = {
    image: Buffer,
    mimeType: string
}