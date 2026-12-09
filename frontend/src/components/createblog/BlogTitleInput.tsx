import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Props {
    value: string;
    onChange: (value: string) => void;
}

export default function BlogTTitleInput({ value, onChange }: Props) {
    return (
        <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input
                id="title"
                value={value}
                onChange={e => onChange(e.target.value)}
                placeholder="My blog title"
                aria-label="title"
            />
        </div>
    );
}