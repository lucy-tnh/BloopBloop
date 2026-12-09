import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface Props {
    userId: string;
    firstName: string;
    lastName: string;
    email: string;
}

export default function ProfileCard({ userId, firstName, lastName, email }: Props) {
    return (
        <div className="flex flex-col items-center gap-3">
            <Avatar className="h-20 w-20">
                <AvatarImage src={`${BASE_URL}/users/${userId}/image`} alt="Profile picture" />
                <AvatarFallback>{firstName[0]}{lastName[0]}</AvatarFallback>
            </Avatar>
            <div className="text-center">
                <h2 className="text-xl font-semibold">{firstName} {lastName}</h2>
                <p className="text-sm text-muted-foreground">{email}</p>
            </div>
        </div>
    );
}