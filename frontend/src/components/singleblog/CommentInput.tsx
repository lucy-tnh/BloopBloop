import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, Send } from "lucide-react";
import api from '@/api/api';
import {useEffect, useState} from "react";
import { useNavigate } from "react-router-dom";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface Props {
    blogId: string;
    onCommentAdded: () => void;
    parentId?: number;
}

export default function CommentInput({ blogId, onCommentAdded, parentId }: Props) {
    const userId = localStorage.getItem("userId");
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [comment, setComment] = useState("");
    const [error, setError] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        if (!userId) return;
        api.get(`/users/${userId}`)
            .then((userRes) => {
                setFirstName(userRes.data.firstName);
                setLastName(userRes.data.lastName);
            })
    }, [userId]);

    const handleSubmit = async () => {
        if (!comment.trim()) return;
        try {
            await api.post(`/blogs/${blogId}/comments`, {
                comment,
                parentId : parentId ?? null,
            });
            setComment("");
            onCommentAdded();
        } catch (e: any) {
            if (e.response?.status === 401) {
                alert("You must be logged in to comment.");
                navigate("/login");
            } else if (e.response?.status === 403) {
                setError("You cannot reply to a reply.");
            } else {
                setError("Failed to post comment.");
            }
        }
    };

    return (
        <div className="flex flex-col gap-2">
            {error && (
                <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}
            <div className="flex items-start gap-3">
                <Avatar className="h-8 w-8 shrink-0">
                    <AvatarImage src={`${BASE_URL}/users/${userId}/image`} alt={`${firstName} ${lastName}`} />
                    <AvatarFallback>
                        {firstName[0]}{lastName[0]}
                    </AvatarFallback>
                </Avatar>
                <div className="flex gap-2 flex-1">
                    <Input
                        className="w-full"
                        placeholder="Write a comment..."
                        aria-label="comment"
                        value={comment}
                        onChange={e => setComment(e.target.value)}
                        onKeyDown={e => { if (e.key === "Enter") handleSubmit(); }}
                    />
                    <Button onClick={handleSubmit}>
                        <Send className="w-4 h-4" />
                    </Button>
                </div>
            </div>
        </div>
    );
}