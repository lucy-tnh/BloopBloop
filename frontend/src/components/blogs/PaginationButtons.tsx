import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";

interface Props {
    totalBlogs: number;
    onPageChange: (page: number) => void;
    currentPage: number;
}

export default function PaginationButtons({ totalBlogs, onPageChange, currentPage }: Props) {
    const numPages = Math.ceil(totalBlogs / 10);
    const numButtons = Math.min(numPages, 3);
    const startButton = Math.max(1, Math.min(currentPage - 1, numPages - numButtons + 1));

    const goToPage = (page: number) => {
        onPageChange(page);
    };

    return (
        <div className="flex items-center gap-2">
            <Button
                variant="outline"
                size="icon"
                className="w-8 h-8 cursor-pointer"
                onClick={() => goToPage(1)}
                disabled={currentPage === 1}
                aria-label="Start"
            >
                <ChevronsLeft className="w-4 h-4" />
            </Button>
            <Button
                variant="outline"
                size="icon"
                className="w-8 h-8 cursor-pointer"
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                aria-label="Previous"
            >
                <ChevronLeft className="w-4 h-4" />
            </Button>
            {Array.from({ length: numButtons }).map((_, i) => startButton + i).map(p => (
                <Button
                    key={p}
                    variant={currentPage === p ? "default" : "outline"}
                    size="icon"
                    className="w-8 h-8 cursor-pointer"
                    onClick={() => goToPage(p)}
                    aria-label={`Page ${p}`}
                >
                    {p}
                </Button>
            ))}
            <Button
                variant="outline"
                size="icon"
                className="w-8 h-8 cursor-pointer"
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === numPages}
                aria-label="Next"
            >
                <ChevronRight className="w-4 h-4" />
            </Button>
            <Button
                variant="outline"
                size="icon"
                className="w-8 h-8 cursor-pointer"
                onClick={() => goToPage(numPages)}
                disabled={currentPage === numPages}
                aria-label="End"
            >
                <ChevronsRight className="w-4 h-4" />
            </Button>
        </div>
    );
}