import { type ChangeEvent } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

interface Props {
    firstName: string;
    lastName: string;
    onFirstNameChange: (value: string) => void;
    onLastNameChange: (value: string) => void;
}

export default function NameInput({ firstName, lastName, onFirstNameChange, onLastNameChange }: Props) {
    return (
        <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
                <Label htmlFor="firstName">First Name</Label>
                <Input
                    id="firstName"
                    value={firstName}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => onFirstNameChange(e.target.value)}
                    placeholder="John"
                    aria-label="First name input"
                />
            </div>
            <div className="space-y-2">
                <Label htmlFor="lastName">Last Name</Label>
                <Input
                    id="lastName"
                    value={lastName}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => onLastNameChange(e.target.value)}
                    placeholder="Doe"
                    aria-label="Last name input"
                />
            </div>
        </div>
    );
}