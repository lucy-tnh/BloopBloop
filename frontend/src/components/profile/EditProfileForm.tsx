import { useState, useEffect } from "react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, Trash2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";
import api from "@/api/api";
import NameInput from "@/components/auth/NameInput";
import EmailInput from "@/components/auth/EmailInput";
import PasswordInput from "@/components/auth/PasswordInput";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface Props {
    userId: string;
    onSuccess: () => void;
    onCancel: () => void;
}

export default function EditProfileForm({ userId, onSuccess, onCancel }: Props) {
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [changePassword, setChangePassword] = useState(false);
    const [image, setImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [hasImage, setHasImage] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [originalEmail, setOriginalEmail] = useState("");

    useEffect(() => {
        api.get(`/users/${userId}`).then(res => {
            setFirstName(res.data.firstName);
            setLastName(res.data.lastName);
            setEmail(res.data.email);
            setOriginalEmail(res.data.email);
        });
        api.get(`/users/${userId}/image`, { responseType: "blob" })
            .then(() => {
                setHasImage(true);
                setImagePreview(`${BASE_URL}/users/${userId}/image`);
            })
            .catch(() => setHasImage(false));
    }, [userId]);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImage(file);
            setImagePreview(URL.createObjectURL(file));
            setHasImage(true);
        }
    };

    const handleRemoveImage = async () => {
        try {
            await api.delete(`/users/${userId}/image`);
            setImage(null);
            setImagePreview(null);
            setHasImage(false);
        } catch {
            setError("Failed to remove profile picture.");
        }
    };

    const handleSubmit = async () => {
        setError("");
        setSuccess("");

        if (newPassword && newPassword.length < 6) {
            setError("New password must be at least 6 characters.");
            return;
        }
        if (newPassword && !currentPassword) {
            setError("Please enter your current password to set a new one.");
            return;
        }

        try {
            const body: any = { firstName, lastName };
            if (email !== originalEmail) body.email = email;
            if (newPassword) {
                body.password = newPassword;
                body.currentPassword = currentPassword;
            }
            await api.patch(`/users/${userId}`, body);
            if (image) {
                await api.put(`/users/${userId}/image`, image, {
                    headers: { "Content-Type": image.type },
                });
            }
            setSuccess("Profile updated successfully.");
            setCurrentPassword("");
            setNewPassword("");
            setChangePassword(false);
            onSuccess();
        } catch (e: any) {
            const status = e.response?.status;
            if (status === 403) {
                setError("Email already in use.");
            } else if (status === 401) {
                setError("Incorrect current password.");
            } else if (status === 400) {
                setError("Invalid email address.");
            } else {
                setError("Failed to update profile.");
            }
        }
    };

    return (
        <div className="space-y-4">
            {error && (
                <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}
            {success && (
                <Alert>
                    <AlertDescription>{success}</AlertDescription>
                </Alert>
            )}
            <div className="flex flex-col items-center gap-2">
                <Avatar className="h-20 w-20">
                    <AvatarImage src={imagePreview ?? ""} alt="Profile picture" />
                    <AvatarFallback>{firstName[0]}{lastName[0]}</AvatarFallback>
                </Avatar>
                <div className="flex gap-2">
                    <Label className="cursor-pointer text-sm text-primary hover:underline">
                        {hasImage ? "Change photo" : "Upload photo"}
                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/gif"
                            className="hidden"
                            onChange={handleImageChange}
                        />
                    </Label>
                    {hasImage && (
                        <button
                            type="button"
                            className="text-sm text-destructive hover:underline flex items-center gap-1 cursor-pointer"
                            onClick={handleRemoveImage}
                        >
                            <Trash2 className="h-3 w-3" />
                            Remove
                        </button>
                    )}
                </div>
            </div>
            <NameInput
                firstName={firstName}
                lastName={lastName}
                onFirstNameChange={setFirstName}
                onLastNameChange={setLastName}
            />
            <EmailInput value={email} onChange={setEmail} />
            <div className="space-y-2">
                <div className="flex items-center gap-2">
                    <Checkbox
                        id="changePassword"
                        checked={changePassword}
                        onCheckedChange={v => setChangePassword(!!v)}
                        className="cursor-pointer"
                    />
                    <Label htmlFor="changePassword" className="cursor-pointer">
                        Change password
                    </Label>
                </div>
                {changePassword && (
                    <div className="space-y-2">
                        <PasswordInput
                            value={currentPassword}
                            onChange={setCurrentPassword}
                            label="Current Password"
                        />
                        <PasswordInput
                            value={newPassword}
                            onChange={setNewPassword}
                            label="New Password"
                        />
                    </div>
                )}
            </div>
            <div className="grid grid-cols-2 gap-3">
                <Button className="w-full cursor-pointer" onClick={handleSubmit}>
                    Save Changes
                </Button>
                <Button className="w-full cursor-pointer" variant="secondary" onClick={onCancel}>
                    Cancel
                </Button>
            </div>
        </div>
    );
}