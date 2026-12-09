import type { Blog, Category, City } from '@/types/blog.type.ts';
import { Card, CardContent, CardHeader } from '@/components/ui/card.tsx';
import { Badge } from '@/components/ui/badge.tsx';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar.tsx';
import { useNavigate } from "react-router-dom";
import { Heart } from "lucide-react";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;
const MAX_CATEGORIES = 5;

interface Props {
    blog: Blog;
    categories: Category[];
    cities: City[];
}

export default function BlogCard({ blog, categories, cities }: Props) {
    const navigate = useNavigate();

    const blogCategories = categories
        .filter(c => blog.categoryIds.includes(c.categoryId))
        .map(c => c.name);

    const city = cities.find(c => c.cityId === blog.cityId)?.name ?? "Unknown";
    const visibleCategories = blogCategories.slice(0, MAX_CATEGORIES);
    const hasMore = blogCategories.length > MAX_CATEGORIES;

    return (
        <Card className="overflow-hidden cursor-pointer h-full" onClick={() => navigate(`/blogs/${blog.blogId}`)}>
            <img
                src={`${BASE_URL}/blogs/${blog.blogId}/image`}
                alt={blog.title}
                className={"w-full h-48 object-cover"}
                onError={(e) => (e.currentTarget.src = "/placeholder.png")}
            />
            <CardHeader>
                <h2 className="text-lg font-semibold">{blog.title}</h2>
                <p className={"text-sm text-muted-foreground"}>{city}</p>
            </CardHeader>
            <CardContent className="space-y-2">
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>{new Date(blog.creationDate).toLocaleString("en-NZ")}</span>
                    <div className="flex items-center gap-1">
                        <Heart className="h-5 w-5" />
                        <span>{blog.numReactions}</span>
                    </div>
                </div>
                <div className="flex flex-wrap gap-1">
                    {visibleCategories.map(name => (
                        <Badge key={name} variant="secondary">{name}</Badge>
                    ))}
                    {hasMore && (
                        <Badge variant="secondary">...</Badge>
                    )}
                </div>
                <div
                    className="flex items-center gap-2 pt-2"
                    onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/users/${blog.creatorId}`);
                    }}
                >
                    <Avatar className="h-8 w-8">
                        <AvatarImage
                            src={`${BASE_URL}/users/${blog.creatorId}/image`}
                            alt="profile"
                            onError={(e) => { e.currentTarget.style.display = "none"; }}
                        />
                        <AvatarFallback>
                            {blog.creatorFirstName[0]}{blog.creatorLastName[0]}
                        </AvatarFallback>
                    </Avatar>
                    <span className="text-sm">{blog.creatorFirstName} {blog.creatorLastName}</span>
                </div>
            </CardContent>
        </Card>
    );
}