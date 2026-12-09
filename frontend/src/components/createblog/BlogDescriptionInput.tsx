import { Label } from "@/components/ui/label";

interface Props {
    value: string;
    onChange: (value: string) => void;
}

export default function BlogDescriptionInput({ value, onChange }: Props) {
    return (
        <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <textarea
                id="description"
                value={value}
                onChange={e => onChange(e.target.value)}
                placeholder="Write your blog content here..."
                className="w-full min-h-32 rounded-md border border-input bg-background px-3 py-2 text-sm resize-y"
            />
        </div>
    );
}