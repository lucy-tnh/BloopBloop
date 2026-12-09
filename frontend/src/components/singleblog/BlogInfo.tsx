import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {Button} from "@/components/ui/button";
import type { BlogFull, BlogReaction } from "@/types/blog.type";
import { Skull, Shrimp, Croissant, Heart, Flame, Pencil, Trash2 } from "lucide-react";
import {Link, useNavigate} from "react-router-dom";
import api from '@/api/api';
import {useEffect, useState} from "react";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const REACTION_ICONS: Record<string, React.ReactNode> = {
    REACTION_1: <Heart className="h-5 w-5 text-blue-500" />,
    REACTION_2: <Flame className="h-5 w-5 text-orange-500" />,
    REACTION_3: <Shrimp className="h-5 w-5 text-indigo-500" />,
    REACTION_4: <Croissant className="h-5 w-5 text-yellow-600" />,
    REACTION_5: <Skull className="h-5 w-5 text-red-500" />,
};

interface Props {
    blog: BlogFull;
    city: string;
    blogCategories: string[];
    reactions: BlogReaction[];
    id: string;
    owned: boolean;
    onReactionUpdate: () => void;
}

export default function BlogInfo({ blog, city, blogCategories, reactions, id, owned, onReactionUpdate }: Props) {
    const navigate = useNavigate();
    const [userReaction, setUserReaction] = useState<string | null>(null);

    useEffect(() => {
        const currentUserId = localStorage.getItem("userId");
        const existing = reactions.find(r => r.userId.toString() === currentUserId);
        if (existing) setUserReaction(existing.reaction);
    }, [reactions]);

    const reactionCounts = reactions.reduce((acc, r) => {
        acc[r.reaction] = (acc[r.reaction] ?? 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    const handleDelete = async () => {
        if (!confirm("Are you sure you want to delete this blog?")) return;
        try {
            await api.delete(`/blogs/${id}`);
            navigate("/");
        } catch (e: any) {
            if (e.response?.status === 403) {
                alert("You cannot delete a blog that has comments.")
            } else {
                alert("Failed to delete blog.")
            }
        }
    };

    const handleReact = async (reaction: string) => {
        try {
            if (userReaction === reaction) {
                await api.delete(`/blogs/${id}/react`);
                setUserReaction(null);
            } else {
                await api.post(`/blogs/${id}/react`, { reaction });
                setUserReaction(reaction);
            }
            onReactionUpdate();
        } catch (e: any) {
            if (e.response?.status === 401) {
                alert("You must be logged in to react to posts.")
                navigate("/login");
            }
        }
    };

    return (
        <Card className="w-full h-full">
            <CardContent className="min-h-96 space-y-6">
                <img
                    src={`${BASE_URL}/blogs/${id}/image?t=${Date.now()}`}
                    alt={blog.title}
                    className="w-full h-72 object-cover rounded-lg shrink-0"
                    onError={(e) => (e.currentTarget.src = "/placeholder.png")}
                />
                <div className="space-y-4 flex-1">
                    <div className="flex items-center gap-3 justify-between">
                        <div className="flex gap-3">
                            <div
                                className="flex items-start gap-3 cursor-pointer"
                                onClick={() => navigate(`/users/${blog.creatorId}`)}
                            >
                                <Avatar className="h-10 w-10">
                                    <AvatarImage src={`${BASE_URL}/users/${blog.creatorId}/image`} alt={`${blog.creatorFirstName} ${blog.creatorLastName}`} />
                                    <AvatarFallback>
                                        {blog.creatorFirstName[0]}{blog.creatorLastName[0]}
                                    </AvatarFallback>
                                </Avatar>
                            </div>
                            <div>
                                <p className="font-medium">{blog.creatorFirstName} {blog.creatorLastName}</p>
                                <p className="text-sm text-muted-foreground">
                                    {new Date(blog.creationDate).toLocaleString("en-NZ")}
                                </p>
                            </div>
                        </div>
                        {owned && (
                            <div className="flex items-end gap-2">
                                <Link to={`/blogs/${id}/edit`}>
                                    <Button>
                                        <Pencil className="w-4 h-4" />
                                        Edit
                                    </Button>
                                </Link>
                                <Button variant="destructive" onClick={handleDelete}>
                                    <Trash2 className="w-4 h-4" />
                                    Delete
                                </Button>
                            </div>
                        )}
                    </div>
                    <p className="text-sm text-muted-foreground">{city}</p>
                    <div className="flex flex-wrap gap-2">
                        {blogCategories.map(name => (
                            <Badge key={name} variant="secondary">{name}</Badge>
                        ))}
                    </div>
                    {blog.series && (
                        <p className="text-sm text-muted-foreground">Series: {blog.series}</p>
                    )}
                    <p className="text-base leading-relaxed">{blog.description}</p>
                    <div className="flex flex-wrap gap-4 pt-2">
                        {Object.entries(REACTION_ICONS).map(([key, icon]) =>
                            owned ? (
                                <div key={key} className="flex items-center gap-1 text-sm">
                                    {icon}
                                    <span>{reactionCounts[key] ?? 0}</span>
                                </div>
                            ) : (
                                <Button
                                    key={key}
                                    className={`flex items-center gap-1 text-sm px-2 py-1 border transition-colors cursor-pointer
                                        ${userReaction === key ? "bg-secondary text-primary" : "hover:bg-muted"}`}
                                    variant="ghost"
                                    onClick={() => handleReact(key)}
                                >
                                    {icon}
                                    <span>{reactionCounts[key] ?? 0}</span>
                                </Button>
                            )
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}