import type { Blog, Category, City } from "@/types/blog.type";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import BlogCard from "@/components/blogs/BlogCard";

interface Props {
    blogs: Blog[];
    categories: Category[];
    cities: City[];
}

function SeriesSection({ title, blogs, categories, cities }: { title: string; blogs: Blog[]; categories: Category[]; cities: City[] }) {
    return (
        <div className="space-y-4">
            <h2 className="text-xl font-semibold">{title}</h2>
            <Carousel opts={{ align: "start" }} className="w-full">
                <CarouselContent>
                    {blogs
                        .sort((a, b) => new Date(b.creationDate).getTime() - new Date(a.creationDate).getTime())
                        .map(blog => (
                            <CarouselItem key={blog.blogId} className="md:basis-1/3 lg:basis-1/4">
                                <BlogCard blog={blog} categories={categories} cities={cities} />
                            </CarouselItem>
                        ))}
                </CarouselContent>
                <CarouselPrevious />
                <CarouselNext />
            </Carousel>
        </div>
    );
}

export default function UserBlogSeries({ blogs, categories, cities }: Props) {
    const groupedBySeries = blogs.reduce((acc, blog) => {
        const key = blog.series ?? "__none__";
        if (!acc[key]) acc[key] = [];
        acc[key].push(blog);
        return acc;
    }, {} as Record<string, Blog[]>);

    const seriesNames = Object.keys(groupedBySeries)
        .filter(k => k !== "__none__")
        .sort();

    const noSeriesBlogs = groupedBySeries["__none__"] ?? [];

    if (blogs.length === 0) return null;

    return (
        <div className="w-full space-y-8">
            {seriesNames.map(series => (
                <SeriesSection
                    key={series}
                    title={series}
                    blogs={groupedBySeries[series]}
                    categories={categories}
                    cities={cities}
                />
            ))}
            {noSeriesBlogs.length > 0 && (
                <SeriesSection
                    title="No Series"
                    blogs={noSeriesBlogs}
                    categories={categories}
                    cities={cities}
                />
            )}
        </div>
    );
}