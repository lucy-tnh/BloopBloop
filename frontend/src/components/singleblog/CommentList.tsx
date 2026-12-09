import type { BlogComment } from "@/types/blog.type";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import CommentInput from "@/components/singleblog/CommentInput";
import { useAuth } from "@/context/AuthContext";
import { useState } from "react";
import {useNavigate} from "react-router-dom";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface Props {
    comments: BlogComment[];
    uniqueCommenters: number;
    blogId: string;
    onCommentAdded: () => void;
}

export default function CommentList({ comments, uniqueCommenters, blogId, onCommentAdded }: Props) {
    const { token } = useAuth();
    const [replyingTo, setReplyingTo] = useState<number | null>(null);

    const topLevel = comments.filter(c => c.parentId === null)
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    return (
        <Card className="w-full h-full">
            <CardContent className="space-y-4">
                <div className="flex gap-2 items-baseline">
                    <h2 className="text-xl font-semibold">Comments</h2>
                    <p className="text-sm text-muted-foreground">
                        {uniqueCommenters} commenter{uniqueCommenters !== 1 ? "s" : ""}
                    </p>
                </div>
                {token ? (
                    <div className="pt-4 border-t">
                        <CommentInput blogId={blogId} onCommentAdded={onCommentAdded} />
                    </div>
                ) : (
                    <p className="text-sm text-muted-foreground pt-4 border-t">
                        <a href="/login" className="text-primary hover:underline">Log in</a> to comment.
                    </p>
                )}
                {topLevel.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No comments yet.</p>
                ) : (
                    topLevel.map(comment => {
                        const replyCount = comments.filter(r => r.parentId === comment.commentId).length;
                        return (
                            <div key={comment.commentId} className="space-y-2">
                                <CommentItem comment={comment} />
                                <div className="flex items-center gap-3 ml-11">
                                    <p className="text-xs text-muted-foreground">
                                        {replyCount} {replyCount === 1 ? "reply" : "replies"}
                                    </p>
                                    {token && (
                                        <button
                                            className="text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                                            onClick={() => setReplyingTo(
                                                replyingTo === comment.commentId ? null : comment.commentId
                                            )}
                                        >
                                            {replyingTo === comment.commentId ? "Cancel" : "Reply"}
                                        </button>
                                    )}
                                </div>
                                {replyingTo === comment.commentId && (
                                    <div className="ml-11">
                                        <CommentInput
                                            blogId={blogId}
                                            parentId={comment.commentId}
                                            onCommentAdded={() => {
                                                setReplyingTo(null);
                                                onCommentAdded();
                                            }}
                                        />
                                    </div>
                                )}
                                {comments
                                    .filter(r => r.parentId === comment.commentId)
                                    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
                                    .map(reply => (
                                        <div key={reply.commentId} className="ml-11">
                                            <CommentItem comment={reply} />
                                        </div>
                                    ))
                                }
                            </div>
                        );
                    })
                )}
            </CardContent>
        </Card>
    );
}

function CommentItem({ comment }: { comment: BlogComment }) {
    const navigate = useNavigate();

    return (
        <div
            className="flex items-start gap-3 cursor-pointer"
            onClick={() => navigate(`/users/${comment.commenterId}`)}
        >
            <Avatar className="h-8 w-8">
                <AvatarImage src={`${BASE_URL}/users/${comment.commenterId}/image`} alt={`${comment.commenterFirstName} ${comment.commenterLastName}`} />
                <AvatarFallback>
                    {comment.commenterFirstName[0]}{comment.commenterLastName[0]}
                </AvatarFallback>
            </Avatar>
            <div className="space-y-1">
                <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">
                        {comment.commenterFirstName} {comment.commenterLastName}
                    </span>
                    <span className="text-xs text-muted-foreground">
                        {new Date(comment.timestamp).toLocaleString("en-NZ")}
                    </span>
                </div>
                <p className="text-sm">{comment.comment}</p>
            </div>
        </div>
    );
}