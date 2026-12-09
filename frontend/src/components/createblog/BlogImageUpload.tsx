import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

interface Props {
    imagePreview: string | null;
    onChange: (file: File) => void;
    isEdit?: boolean;
}

export default function BlogImageUpload({ imagePreview, onChange, isEdit }: Props) {
    return (
        <div className="space-y-2">
            <Label>Image {isEdit ? "(optional)" : "*"}</Label>
            {imagePreview && (
                <img src={imagePreview} alt="preview" className="w-full h-48 object-cover rounded-lg" />
            )}
            <Input
                type="file"
                accept="image/jpeg, image/png, image/gif"
                onChange={e => {
                    const file = e.target.files?.[0];
                    if (file) {
                        onChange(file);
                    }
                }}
                aria-label="image"
            />
        </div>
    )
}