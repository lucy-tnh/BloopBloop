import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";
import { useNavigate, useParams } from "react-router-dom";
import { useEffect } from "react";
import EditProfileForm from "@/components/profile/EditProfileForm";

export default function EditProfilePage() {
    const { userId } = useAuth();
    const { id } = useParams();
    const navigate = useNavigate();

    useEffect(() => {
        if (userId !== id) navigate("/");
    }, [userId, id]);

    return (
        <div className="flex flex-col items-center justify-center gap-4 p-8">
            <h1 className="text-3xl font-bold">Edit Profile</h1>
            <Card className="w-full max-w-md">
                <CardContent className="pt-6">
                    <EditProfileForm
                        userId={userId ?? ""}
                        onSuccess={() => navigate(`/users/${userId}`)}
                        onCancel={() => navigate(`/users/${userId}`)}
                    />
                </CardContent>
            </Card>
        </div>
    );
}