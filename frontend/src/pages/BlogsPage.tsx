import { useEffect, useState } from "react";
import api from "@/api/api";
import type { Blog, Category, City } from "@/types/blog.type";
import BlogList from "@/components/blogs/BlogList.tsx";
import FilterPanel from "@/components/blogs/FilterPanel.tsx";
import SortDropdown from "@/components/blogs/SortDropdown.tsx";
import PaginationButtons from "@/components/blogs/PaginationButtons.tsx";
import { useSearchParams, useLocation, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";

export default function BlogsPage() {
    const { token } = useAuth();
    const [blogs, setBlogs] = useState<Blog[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [cities, setCities] = useState<City[]>([]);
    const [searchParams] = useSearchParams();
    const q = searchParams.get("q") ?? "";
    const [selectedCategories, setSelectedCategories] = useState<number[]>([]);
    const [selectedCities, setSelectedCities] = useState<number[]>([]);
    const [minReactions, setMinReactions] = useState<number | "">("");
    const location = useLocation();
    const [sortBy, setSortBy] = useState("CREATED_DESC");
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        setLoading(true);
        setError("");
        Promise.all([
            api.get("/blogs", {
                params: {
                    q: q || undefined,
                    categoryIds: selectedCategories.length ? selectedCategories : undefined,
                    cityIds: selectedCities.length ? selectedCities : undefined,
                    numReactions: minReactions || undefined,
                    sortBy,
                }}),
            api.get("/blogs/categories"),
            api.get("/blogs/cities"),
        ]).then(([blogsRes, categoriesRes, citiesRes]) => {
            setBlogs(blogsRes.data.blogs);
            setCategories(categoriesRes.data);
            setCities(citiesRes.data);
        }).catch(() => setError("Failed to fetch data"))
            .finally(() => setLoading(false));
    }, [q, selectedCategories, selectedCities, minReactions, sortBy, location.key]);

    useEffect(() => {
        setCurrentPage(1);
    }, [q, selectedCategories, selectedCities, minReactions, sortBy]);

    const handleApply = (cats: number[], cities: number[], reactions: number | "") => {
        setSelectedCategories(cats);
        setSelectedCities(cities);
        setMinReactions(reactions);
    };

    if (loading) return <p>Loading...</p>;
    if (error) return <p>{error}</p>;

    return (
        <div className="flex gap-6 p-8 items-start">
            <div>
                <FilterPanel
                    categories={categories}
                    cities={cities}
                    selectedCategories={selectedCategories}
                    selectedCities={selectedCities}
                    minReactions={minReactions}
                    onApply={handleApply}
                />
            </div>
            <div className="flex-1">
                <div className="relative flex items-center">
                    {token && (
                        <div className="mr-auto ml-8">
                            <Link to="/blogs/new">
                                <Button className="w-36 text-sm font-bold cursor-pointer">
                                    + Create Blog
                                </Button>
                            </Link>
                        </div>
                    )}
                    <div className="absolute left-1/2 -translate-x-1/2">
                        <PaginationButtons totalBlogs={blogs.length} onPageChange={setCurrentPage} currentPage={currentPage} />
                    </div>
                    <div className="ml-auto mr-8">
                        <SortDropdown onSort={setSortBy} sortBy={ sortBy.length === 0 ? "CREATED_DESC" : sortBy } />
                    </div>
                </div>
                <BlogList blogs={blogs} categories={categories} cities={cities} startIndex={(currentPage - 1) * 9} endIndex={currentPage * 9}/>
                <div className="flex justify-center mb-4 text-sm text-muted-foreground">
                    <p>Viewing blogs {(currentPage - 1) * 9 + 1} - {currentPage * 9 > blogs.length ? blogs.length : currentPage * 9} of {blogs.length} blogs.</p>
                </div>
                <div className="flex justify-center">
                    <PaginationButtons totalBlogs={blogs.length} onPageChange={setCurrentPage} currentPage={currentPage} />
                </div>
            </div>
        </div>
    );
}