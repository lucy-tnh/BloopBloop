import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import api from "@/api/api";
import type { Blog, Category, City } from "@/types/blog.type";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import BlogCard from "@/components/blogs/BlogCard";

export default function MyActivitiesPage() {
    const { userId } = useAuth();
    const [categories, setCategories] = useState<Category[]>([]);
    const [cities, setCities] = useState<City[]>([]);
    const [createdBlogs, setCreatedBlogs] = useState<Blog[]>([]);
    const [interactedBlogs, setInteractedBlogs] = useState<Blog[]>([]);
    const [reactedBlogs, setReactedBlogs] = useState<Blog[]>([]);
    const [commentedBlogs, setCommentedBlogs] = useState<Blog[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!userId) return;
        Promise.all([
            api.get("/blogs/categories"),
            api.get("/blogs/cities"),
            api.get("/blogs", { params: { creatorId: userId } }),
            api.get("/blogs", { params: { interactedByMe: true } }),
        ]).then(([categoriesRes, citiesRes, createdRes, interactedRes]) => {
            setCategories(categoriesRes.data);
            setCities(citiesRes.data);
            setCreatedBlogs(createdRes.data.blogs);
            setInteractedBlogs(interactedRes.data.blogs);
        }).finally(() => setLoading(false));
    }, [userId]);

    useEffect(() => {
        if (!userId || interactedBlogs.length === 0) return;
        Promise.all(
            interactedBlogs.map(blog =>
                Promise.all([
                    api.get(`/blogs/${blog.blogId}/react`),
                    api.get(`/blogs/${blog.blogId}/comments`),
                ]).then(([reactRes, commentRes]) => {
                    const reacted = reactRes.data.some((r: any) => r.userId.toString() === userId);
                    const commented = commentRes.data.some((c: any) => c.commenterId.toString() === userId);
                    return { blog, reacted, commented };
                })
            )
        ).then(results => {
            setReactedBlogs(results.filter(r => r.reacted).map(r => r.blog));
            setCommentedBlogs(results.filter(r => r.commented).map(r => r.blog));
        });
    }, [interactedBlogs, userId]);

    if (loading) return <p>Loading...</p>;

    return (
        <div className="max-w-7xl mx-auto p-8 space-y-10">
            <h1 className="text-3xl font-bold">My Activities</h1>
            <ActivitySection
                title="Blogs I Created"
                blogs={createdBlogs}
                categories={categories}
                cities={cities}
            />
            <ActivitySection
                title="Blogs I Reacted To"
                blogs={reactedBlogs}
                categories={categories}
                cities={cities}
            />
            <ActivitySection
                title="Blogs I Commented On"
                blogs={commentedBlogs}
                categories={categories}
                cities={cities}
            />
        </div>
    );
}

interface SectionProps {
    title: string;
    blogs: Blog[];
    categories: Category[];
    cities: City[];
}

function ActivitySection({ title, blogs, categories, cities }: SectionProps) {
    return (
        <div className="space-y-4">
            <h2 className="text-xl font-semibold">{title}</h2>
            {blogs.length === 0 ? (
                <p className="text-sm text-muted-foreground">No blogs found.</p>
            ) : (
                <Carousel opts={{ align: "start" }} className="w-full">
                    <CarouselContent>
                        {blogs.map(blog => (
                            <CarouselItem key={blog.blogId} className="md:basis-1/3 lg:basis-1/4">
                                <BlogCard blog={blog} categories={categories} cities={cities} />
                            </CarouselItem>
                        ))}
                    </CarouselContent>
                    <CarouselPrevious />
                    <CarouselNext />
                </Carousel>
            )}
        </div>
    );
}