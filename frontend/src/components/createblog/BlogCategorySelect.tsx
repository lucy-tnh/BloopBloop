import { Label } from "@/components/ui/label";
import type { Category } from "@/types/blog.type";

interface Props {
    categories: Category[];
    selected: number[];
    onChange: (id: number) => void;
}

export default function BlogCategorySelect({ categories, selected, onChange }: Props) {
    return (
        <div className="space-y-2">
            <Label htmlFor="series">Categories *</Label>
            <div className="grid grid-cols-3 gap-2">
                {categories.map(c => (
                    <label key={c.categoryId} className="flex items-center gap-2 text-sm cursor-pointer">
                        <input
                            type="checkbox"
                            checked={selected.includes(c.categoryId)}
                            onChange={() => onChange(c.categoryId)}
                        />
                        {c.name}
                    </label>
                ))}
            </div>
        </div>
    );
}