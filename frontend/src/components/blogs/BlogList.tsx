import type { Blog, Category, City } from '@/types/blog.type.ts';
import BlogCard from './BlogCard.tsx';

interface Props {
    blogs: Blog[];
    categories: Category[];
    cities: City[];
    startIndex: number;
    endIndex: number;
}

export default function BlogList({ blogs, categories, cities, startIndex, endIndex }: Props) {
    if (blogs.length === 0) return (
        <div className="flex items-center justify-center w-full h-170">
            <p className="text-muted-foreground">No blogs found</p>
        </div>
    );

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-8">
            {blogs.slice(startIndex, endIndex).map(blog => (
                <BlogCard key={blog.blogId} blog={blog} categories={categories} cities={cities} />
            ))}
        </div>
    );
}