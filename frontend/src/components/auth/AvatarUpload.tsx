import { useRef, type ChangeEvent } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Props {
    imagePreview: string | null;
    firstName: string;
    lastName: string;
    onChange: (file: File) => void;
}

export default function AvatarUpload({ imagePreview, firstName, lastName, onChange }: Props) {
    const imageInputRef = useRef<HTMLInputElement>(null);

    const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) onChange(file);
    };

    return (
        <div className="flex flex-col items-center gap-2">
            <Avatar className="h-20 w-20">
                <AvatarImage src={imagePreview ?? "/default_avatar.png"} alt="profile image" />
                <AvatarFallback>
                    {firstName[0]}{lastName[0]}
                </AvatarFallback>
            </Avatar>
            <div className="space-y-1 text-center">
                <Label
                    className="cursor-pointer hover:underline text-sm"
                    onClick={() => imageInputRef.current?.click()}
                >
                    {imagePreview ? "Change photo" : "Upload photo (optional)"}
                </Label>
                <Input
                    ref={imageInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/gif"
                    className="hidden"
                    onChange={handleImageChange}
                    aria-label="Profile picture upload"
                />
            </div>
        </div>
    );
}