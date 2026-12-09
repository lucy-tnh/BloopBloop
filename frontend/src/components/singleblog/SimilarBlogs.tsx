import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import BlogCard from "@/components/blogs/BlogCard";
import type { Blog, Category, City } from "@/types/blog.type";

interface Props {
    similarBlogs: Blog[];
    categories: Category[];
    cities: City[];
}

export default function SimilarBlogs({ similarBlogs, categories, cities }: Props) {
    if (similarBlogs.length === 0) return null;

    return (
        <div className="col-span-5 mt-7 mb-7">
            <h2 className="text-xl font-semibold mb-4">Similar Blogs</h2>
            <Carousel opts={{ align: "start" }} className="w-full">
                <CarouselContent>
                    {similarBlogs.map(b => (
                        <CarouselItem key={b.blogId} className="md:basis-1/3 lg:basis-1/4">
                            <BlogCard blog={b} categories={categories} cities={cities} />
                        </CarouselItem>
                    ))}
                </CarouselContent>
                <CarouselPrevious />
                <CarouselNext />
            </Carousel>
        </div>
    );
}