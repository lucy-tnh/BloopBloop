import { Label } from "@/components/ui/label";
import type { City } from "@/types/blog.type";

interface Props {
    cities: City[];
    value: number | "";
    onChange: (value: number) => void;
}

export default function BlogCitySelect({ cities, value, onChange }: Props) {
    return (
        <div className="space-y-2">
            <Label htmlFor="city">City *</Label>
            <select
                id="city"
                value={value}
                onChange={e => onChange(Number(e.target.value))}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
                <option value="">Select a city</option>
                {cities.map(c => (
                    <option key={c.cityId} value={c.cityId}>{c.name}</option>
                ))}
            </select>
        </div>
    );
}