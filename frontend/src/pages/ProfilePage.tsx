import { useState, useEffect } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import api from "@/api/api";
import ProfileCard from "@/components/profile/ProfileCard";
import UserBlogSeries from "@/components/profile/UserBlogSeries";
import { useAuth } from "@/context/AuthContext";
import { useNavigate, useParams } from "react-router-dom";
import type { Blog, Category, City } from "@/types/blog.type";

export default function ProfilePage() {
    const { userId, logout } = useAuth();
    const { id } = useParams();
    const navigate = useNavigate();
    const isMe = userId === id;
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [blogs, setBlogs] = useState<Blog[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [cities, setCities] = useState<City[]>([]);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!id) return;
        Promise.all([
            api.get(`/users/${id}`),
            api.get("/blogs", { params: { creatorId: id } }),
            api.get("/blogs/categories"),
            api.get("/blogs/cities"),
        ]).then(([userRes, blogsRes, categoriesRes, citiesRes]) => {
            setFirstName(userRes.data.firstName);
            setLastName(userRes.data.lastName);
            setEmail(isMe ? (userRes.data.email ?? "") : "");
            setBlogs(blogsRes.data.blogs);
            setCategories(categoriesRes.data);
            setCities(citiesRes.data);
        }).catch((e: any) => {
            if (e.response?.status === 404) {
                setError("User not found.");
            } else {
                setError("Failed to fetch user.");
            }
        });
    }, [id, isMe]);

    const handleLogout = async () => {
        try {
            await api.post("/users/logout");
        } catch {
            setError("Failed to log out.");
        } finally {
            logout();
            navigate("/");
        }
    };

    return (
        <div className="flex flex-col items-center gap-4 p-8">
            <h1 className="text-3xl font-bold">
                {isMe ? "My Profile" : `${firstName} ${lastName}`}
            </h1>
            <Card className="w-full max-w-md">
                <CardContent className="space-y-4 pt-6">
                    {error && (
                        <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}
                    <ProfileCard
                        userId={id ?? ""}
                        firstName={firstName}
                        lastName={lastName}
                        email={isMe ? email : ""}
                    />
                    {isMe && (
                        <div className="grid grid-cols-2 gap-3">
                            <Button
                                variant="outline"
                                className="w-full cursor-pointer"
                                onClick={() => navigate(`/users/${userId}/edit`)}
                            >
                                Edit Profile
                            </Button>
                            <Button variant="destructive" className="w-full cursor-pointer" onClick={handleLogout}>
                                Logout
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>
            <div className="w-full max-w-5xl pb-8">
                <UserBlogSeries blogs={blogs} categories={categories} cities={cities} />
            </div>
        </div>
    );
}