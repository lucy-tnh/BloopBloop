import { useEffect, useState } from "react";
import {useNavigate, useLocation, useParams} from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import api from "@/api/api";
import type {Category, City} from "@/types/blog.type";
import BlogTitleInput from "@/components/createblog/BlogTitleInput";
import BlogDescriptionInput from "@/components/createblog/BlogDescriptionInput";
import BlogCitySelect from "@/components/createblog/BlogCitySelect";
import BlogCategorySelect from "@/components/createblog/BlogCategorySelect";
import BlogSeriesSelect from "@/components/createblog/BlogSeriesSelect";
import BlogImageUpload from "@/components/createblog/BlogImageUpload";

export default function CreateBlogPage() {
    const navigate = useNavigate();
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [cityId, setCityId] = useState<number | "">("");
    const [selectedCategories, setSelectedCategories] = useState<number[]>([]);
    const [series, setSeries] = useState("");
    const [seriesMode, setSeriesMode] = useState<"existing" | "new" | "none">("none");
    const [image, setImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [categories, setCategories] = useState<Category[]>([]);
    const [cities, setCities] = useState<City[]>([]);
    const [existingSeries, setExistingSeries] = useState<string[]>([]);
    const [error, setError] = useState("");
    const [hasSeries, setHasSeries] = useState(false);
    const { id } = useParams();
    const location = useLocation();
    const isEdit = location.pathname.includes("/edit");
    const { userId } = useAuth();

    useEffect(() => {
        const userId = localStorage.getItem("userId");
        Promise.all([
            api.get("/blogs/categories"),
            api.get("/blogs/cities"),
            api.get("/blogs", { params: { creatorId: userId } }),
        ]).then(([categoriesRes, citiesRes, blogsRes]) => {
            setCategories(categoriesRes.data);
            setCities(citiesRes.data);
            const series = blogsRes.data.blogs
                .map((b: any) => b.series)
                .filter((s: string | null) => s !== null) as string[];
            setExistingSeries([...new Set<string>(series)]);
        });
    }, []);

    useEffect(() => {
        if (!isEdit || !id) return;
        api.get(`/blogs/${id}`).then(blogRes => {
            const blog = blogRes.data;
            if (blog.creatorId.toString() !== userId) {
                navigate("/blogs", { replace: true });
                return;
            }
            setTitle(blog.title);
            setDescription(blog.description);
            setCityId(blog.cityId);
            setSelectedCategories(blog.categoryIds);
            if (blog.series) {
                setHasSeries(true);
                setSeries(blog.series);
                setSeriesMode("existing");
            }
            setImagePreview(`${import.meta.env.VITE_API_BASE_URL}/blogs/${id}/image`);
        });
    }, [id, isEdit, userId]);

    const handleImageChange = (file: File) => {
        setImage(file);
        setImagePreview(URL.createObjectURL(file));
    };

    const handleCategoryChange = (id: number) => {
        setSelectedCategories(prev =>
            prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
        );
    };

    const handleSubmit = async () => {
        setError("");
        if (!title || !description || !cityId || selectedCategories.length === 0 || (!isEdit && !image)) {
            setError("Please fill in all required fields and upload an image.");
            return;
        }
        try {
            if (isEdit) {
                await api.patch(`/blogs/${id}`, {
                    title,
                    description,
                    cityId,
                    categoryIds: selectedCategories,
                    series: hasSeries ? undefined : (series || undefined),
                });
                if (image) {
                    await api.put(`/blogs/${id}/image`, image, {
                        headers: { "Content-Type": image.type },
                    });
                }
                navigate(`/blogs/${id}`, { replace: true });
            } else {
                const blogRes = await api.post("/blogs", {
                    title,
                    description,
                    cityId,
                    categoryIds: selectedCategories,
                    series: series || undefined,
                });
                const blogId = blogRes.data.blogId;
                if (image) {
                    await api.put(`/blogs/${blogId}/image`, image, {
                        headers: { "Content-Type": image.type },
                    });
                }
                navigate(`/blogs/${blogId}`, { replace: true });
            }
        } catch (e: any) {
            if (e.response?.status === 413) {
                setError("Image too large");
            } else {
                setError(e.response?.data?.error ?? `Failed to ${isEdit ? "update" : "create"} blog.`);
            }
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen gap-4 p-8">
            <h1 className="text-3xl font-bold">
                {isEdit ? "Edit Blog" : "Create Blog"}
            </h1>
            <Card className="w-full max-w-2xl">
                <CardContent className="space-y-4">
                    {error && (
                        <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}
                    <BlogTitleInput value={title} onChange={setTitle} />
                    <BlogDescriptionInput value={description} onChange={setDescription} />
                    <BlogCitySelect cities={cities} value={cityId} onChange={setCityId} />
                    <BlogCategorySelect categories={categories} selected={selectedCategories} onChange={handleCategoryChange} />
                    {hasSeries ? (
                        <p className="text-sm text-muted-foreground">Series: {series} (cannot be changed)</p>
                    ) : (
                        <BlogSeriesSelect
                            existingSeries={existingSeries}
                            series={series}
                            seriesMode={seriesMode}
                            onModeChange={setSeriesMode}
                            onSeriesChange={setSeries}
                        />
                    )}
                    <BlogImageUpload imagePreview={imagePreview} onChange={handleImageChange} isEdit={isEdit} />
                    <div className="grid grid-cols-2 gap-3">
                        <Button className="w-full cursor-pointer" onClick={handleSubmit}>
                            {isEdit ? "Update" : "Create"}
                        </Button>
                        <Button
                            className="w-full cursor-pointer"
                            variant="secondary"
                            onClick={() => navigate(isEdit ? `/blogs/${id}` : "/")}
                        >
                            Cancel
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}