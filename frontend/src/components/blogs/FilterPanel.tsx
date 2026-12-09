import type { Category, City } from "@/types/blog.type.ts";
import { Card, CardContent } from "@/components/ui/card.tsx";
import { Label } from "@/components/ui/label.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Checkbox } from "@/components/ui/checkbox.tsx";
import { Button } from "@/components/ui/button.tsx";
import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

interface Props {
    categories: Category[];
    cities: City[];
    selectedCategories: number[];
    selectedCities: number[];
    minReactions: number | "";
    onApply: (selectedCategories: number[],
              selectedCities: number[],
              minReactions: number | "") => void;
}

function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
    const [open, setOpen] = useState(false);

    return (
        <div className="space-y-2">
            <button
                className="flex items-center justify-between w-full text-sm font-bold cursor-pointer"
                onClick={() => setOpen(!open)}
            >
                {title}
                {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" /> }
            </button>
            {open && <div className="space-y-2"> {children}</div>}
        </div>
    );
}

export default function FilterPanel({ categories, cities, selectedCategories, selectedCities, minReactions, onApply }: Props) {
    const [localCategories, setLocalCategories] = useState<number[]>(selectedCategories);
    const [localCities, setLocalCities] = useState<number[]>(selectedCities);
    const [localMinReactions, setLocalMinReactions] = useState<number | "">(minReactions);

    const handleCategoryChange = (id: number) => {
        setLocalCategories(prev => prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]);
    }

    const handleCityChange = (id: number) => {
        setLocalCities(prev => prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]);
    }

    const handleClear = () => {
        setLocalCategories([]);
        setLocalCities([]);
        setLocalMinReactions("");
        onApply([], [], "");
    }

    useEffect(() => {
        setLocalCategories(selectedCategories);
        setLocalCities(selectedCities);
        setLocalMinReactions(minReactions);
    }, [selectedCategories, selectedCities, minReactions]);

    return (
        <Card className="w-64 shrink-0">
            <CardContent className="px-4 pt-1 pb-1 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                    <Button className="w-full cursor-pointer" onClick={() => onApply(localCategories, localCities, localMinReactions)}>
                        Apply Filter
                    </Button>
                    <Button className="w-full cursor-pointer" variant="outline" onClick={handleClear}>
                        Clear Filters
                    </Button>
                </div>
                <FilterSection title="Categories">
                    {categories.map(c => (
                        <div key={c.categoryId} className="flex items-center gap-2">
                            <Checkbox
                                className="cursor-pointer"
                                id={`cat-${c.categoryId}`}
                                checked={localCategories.includes(c.categoryId)}
                                onCheckedChange={() => handleCategoryChange(c.categoryId)}
                            />
                            <Label htmlFor={`cat-${c.categoryId}`} className="text-sm font-normal cursor-pointer">
                                {c.name}
                            </Label>
                        </div>
                    ))}
                </FilterSection>
                <FilterSection title="Cities">
                    {cities.map(c => (
                        <div key={c.cityId} className="flex items-center gap-2">
                            <Checkbox
                                className="cursor-pointer"
                                id={`city-${c.cityId}`}
                                checked={localCities.includes(c.cityId)}
                                onCheckedChange={() => handleCityChange(c.cityId)}
                            />
                            <Label htmlFor={`city-${c.cityId}`} className="text-sm font-normal cursor-pointer">
                                {c.name}
                            </Label>
                        </div>
                    ))}
                </FilterSection>
                <div className="space-y-2">
                    <h3 className="font-bold text-sm">Min Reactions</h3>
                    <Input
                        type="number"
                        min={0}
                        placeholder="0"
                        value={localMinReactions}
                        onChange={e =>
                            setLocalMinReactions(e.target.value === "" ? "" : Number(e.target.value))}
                        aria-label="min reactions"
                    />
                </div>
            </CardContent>
        </Card>
    );
}