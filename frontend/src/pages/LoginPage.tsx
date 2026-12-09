import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import api from "@/api/api";
import EmailInput from "@/components/auth/EmailInput";
import PasswordInput from "@/components/auth/PasswordInput";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async () => {
        setError("");
        try {
            const loginRes = await api.post("/users/login", { email, password });
            login(loginRes.data.token, String(loginRes.data.userId));
            navigate("/");
        } catch (e: any) {
            if (e.response?.status === 400) {
                setError("Invalid email or password");
            } else if (e.response?.status === 401) {
                setError("Incorrect email or password");
            } else {
                setError("Login failed");
            }
            setPassword("");
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen gap-4">
            <h1 className="text-3xl font-bold">Login</h1>
            <Card className="w-full max-w-md">
                <CardContent className="space-y-4 pt-6">
                    {error && (
                        <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}
                    <EmailInput value={email} onChange={setEmail} />
                    <PasswordInput value={password} onChange={setPassword} />
                    <Button className="w-full cursor-pointer" onClick={handleSubmit}>
                        Login
                    </Button>
                    <p className="text-sm text-center text-muted-foreground">
                        Don't have an account?{" "}
                        <a href="/register" className="text-primary hover:underline cursor-pointer">
                            Register
                        </a>
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}