import bcrypt from 'bcrypt';

const hash = async (password: string): Promise<string> => {
    const hashedPassword = await bcrypt.hash(password, 10);
    return Promise.resolve(hashedPassword);
}

const compare = async (plainPassword: string, hashedPassword: string): Promise<boolean> => {
    return await bcrypt.compare(plainPassword, hashedPassword);
}

export {hash, compare}
