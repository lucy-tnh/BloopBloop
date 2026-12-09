import type { BlogFull, Category, City, BlogComment, BlogReaction, Blog } from '@/types/blog.type';
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, ChevronLeft } from "lucide-react";
import CommentList from "@/components/singleblog/CommentList";
import BlogInfo from "@/components/singleblog/BlogInfo";
import SimilarBlogs from "@/components/singleblog/SimilarBlogs";
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from '@/api/api';
import { useAuth } from "@/context/AuthContext.tsx";

export default function BlogPage() {
    const { id } = useParams();
    const { userId } = useAuth();
    const [blog, setBlog] = useState<BlogFull | null>(null);
    const [categories, setCategories] = useState<Category[]>([]);
    const [cities, setCities] = useState<City[]>([]);
    const [reactions, setReactions] = useState<BlogReaction[]>([]);
    const [comments, setComments] = useState<BlogComment[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [similarBlogs, setSimilarBlogs] = useState<Blog[]>([]);
    const navigate = useNavigate();

    useEffect(() => {
        Promise.all([
            api.get(`/blogs/${id}`),
            api.get("/blogs/categories"),
            api.get("/blogs/cities"),
            api.get(`/blogs/${id}/react`),
            api.get(`/blogs/${id}/comments`),
        ]).then(([blogRes, categoriesRes, citiesRes, reactionsRes, commentsRes]) => {
            setBlog(blogRes.data);
            setCategories(categoriesRes.data);
            setCities(citiesRes.data);
            setReactions(reactionsRes.data);
            setComments(commentsRes.data);
        }).catch(() => setError("Failed to fetch blog."))
            .finally(() => setLoading(false));
    }, [id]);

    useEffect(() => {
        if (!blog) return;
        Promise.all([
            api.get("/blogs", { params: { categoryIds: blog.categoryIds } }),
            api.get("/blogs", { params: { cityIds: blog.cityId } }),
            api.get("/blogs", { params: { creatorId: blog.creatorId } }),
        ]).then(([categoryRes, cityRes, creatorRes]) => {
            const all: Blog[] = [
                ...categoryRes.data.blogs,
                ...cityRes.data.blogs,
                ...creatorRes.data.blogs,
            ];
            const seen = new Set<number>();
            const unique = all.filter(b => {
                if (b.blogId === blog.blogId || seen.has(b.blogId)) return false;
                seen.add(b.blogId);
                return true;
            });
            setSimilarBlogs(unique);
        });
    }, [blog]);

    if (loading) return <p>Loading...</p>;
    if (error) return (
        <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
        </Alert>
    );
    if (!blog) return null;

    const city = cities.find(c => c.cityId === blog.cityId)?.name ?? "Unknown";
    const blogCategories = categories
        .filter(c => blog.categoryIds.includes(c.categoryId))
        .map(c => c.name);
    const uniqueCommenters = new Set(comments.map(c => c.commenterId)).size;
    const owned = userId === blog.creatorId.toString();
    const refetchReactions = () => {
        api.get(`/blogs/${id}/react`).then(res => setReactions(res.data));
    };
    const refetchComments = () => {
        api.get(`/blogs/${id}/comments`).then(res => setComments(res.data));
    };

    return (
        <div className="max-w-7xl mx-auto p-8 space-y-6">
            <div className="flex justify-between">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4 cursor-pointer"
                >
                    <ChevronLeft className="h-4 w-4" />
                    Back
                </button>
                <h1 className="text-3xl font-bold">{blog.title}</h1>
            </div>
            <div className="grid grid-cols-5 gap-6 items-stretch">
                <div className="col-span-3 h-full">
                    <BlogInfo
                        blog={blog}
                        city={city}
                        blogCategories={blogCategories}
                        reactions={reactions}
                        id={id!}
                        owned={owned}
                        onReactionUpdate={refetchReactions}
                    />
                </div>
                <div className="col-span-2 h-full">
                    <CommentList
                        comments={comments}
                        uniqueCommenters={uniqueCommenters}
                        blogId={id!}
                        onCommentAdded={refetchComments}
                    />
                </div>
                <SimilarBlogs similarBlogs={similarBlogs} categories={categories} cities={cities} />
            </div>
        </div>
    );
}