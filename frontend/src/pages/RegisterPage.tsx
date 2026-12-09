import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import api from "@/api/api";
import AvatarUpload from "@/components/auth/AvatarUpload";
import NameInput from "@/components/auth/NameInput";
import EmailInput from "@/components/auth/EmailInput";
import PasswordInput from "@/components/auth/PasswordInput";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function RegisterPage() {
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [image, setImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [error, setError] = useState("");
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleImageChange = (file: File) => {
        if (file.type !== "image/png" && file.type !== "image/jpeg" && file.type !== "image/gif") {
            setError("Invalid image type, must be .png, .jpeg, or .gif");
            return;
        }
        setImage(file);
        setImagePreview(URL.createObjectURL(file));
    };

    const validateEmail = () =>
        /^[^\W_]+\w*([\.-]\w+)*@[^\W_]+(-[^\W_]+)*\.[a-zA-Z]+(\.[a-zA-Z]+){0,2}$/.test(email);

    const handleSubmit = async () => {
        setError("");
        if (!validateEmail()) {
            setError("Please enter a valid email");
            setPassword("");
            return;
        }
        if (password.length < 6) {
            setError("Password must be at least 6 characters long");
            setPassword("");
            return;
        }
        try {
            const registerRes = await api.post("/users/register", { firstName, lastName, email, password });
            const userId = registerRes.data.userId;
            const loginRes = await api.post("/users/login", { email, password });
            if (image) {
                await api.put(`/users/${userId}/image`, image, {
                    headers: { "Content-Type": image.type },
                });
            }
            login(loginRes.data.token, String(userId));
            navigate("/");
        } catch (e: any) {
            const status = e.response?.status;
            if (status === 403) {
                setError("Email address already in use.");
            } else if (status === 400) {
                setError("Please enter a valid email address.");
            } else {
                setError("Registration failed.");
            }
            setPassword("");
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen gap-4">
            <h1 className="text-3xl font-bold">Register</h1>
            <Card className="w-full max-w-md">
                <CardContent className="space-y-4 pt-6">
                    {error && (
                        <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}
                    <AvatarUpload
                        imagePreview={imagePreview}
                        firstName={firstName}
                        lastName={lastName}
                        onChange={handleImageChange}
                    />
                    <NameInput
                        firstName={firstName}
                        lastName={lastName}
                        onFirstNameChange={setFirstName}
                        onLastNameChange={setLastName}
                    />
                    <EmailInput value={email} onChange={setEmail} />
                    <PasswordInput value={password} onChange={setPassword} />
                    <Button className="w-full" onClick={handleSubmit}>
                        Register
                    </Button>
                    <p className="text-sm text-center text-muted-foreground">
                        Already have an account?{" "}
                        <a href="/login" className="text-primary hover:underline">
                            Login
                        </a>
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}