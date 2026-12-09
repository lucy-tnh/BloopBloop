import { ChevronDown, ChevronUp } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuLabel,
    DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu.tsx";
import { Button } from "@/components/ui/button.tsx";
import { useState } from "react";

interface Props {
    onSort: (value: string) => void;
    sortBy: string;
}

export default function SortDropdown({ onSort, sortBy }: Props) {
    const [position, setPosition] = useState(sortBy);
    const [isOpen, setIsOpen] = useState(false);

    const handleSort = (value: string) => {
        setPosition(value);
        onSort(value);
    }

    return (
        <DropdownMenu onOpenChange={setIsOpen}>
            <DropdownMenuTrigger asChild>
                <Button
                    className="flex items-center justify-between w-48 text-sm font-bold cursor-pointer"
                    variant="outline"
                >
                    Sort By
                    { isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" /> }
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-32">
                <DropdownMenuRadioGroup value={position} onValueChange={handleSort}>
                    <DropdownMenuLabel>Title</DropdownMenuLabel>
                    <DropdownMenuRadioItem className="cursor-pointer" value="ALPHABETICAL_ASC">A to Z</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem className="cursor-pointer" value="ALPHABETICAL_DESC">Z to A</DropdownMenuRadioItem>
                    <DropdownMenuLabel>Number of Reactions</DropdownMenuLabel>
                    <DropdownMenuRadioItem className="cursor-pointer" value="REACTIONS_ASC">Low to High</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem className="cursor-pointer" value="REACTIONS_DESC">High to Low</DropdownMenuRadioItem>
                    <DropdownMenuLabel>Date Created</DropdownMenuLabel>
                    <DropdownMenuRadioItem className="cursor-pointer" value="CREATED_ASC">Old to New</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem className="cursor-pointer" value="CREATED_DESC">New to Old</DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}