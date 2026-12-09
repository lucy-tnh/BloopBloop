import { Link, useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
    const { token, userId, logout } = useAuth();
    const [search, setSearch] = useState("");
    const navigate = useNavigate();
    const searchRef = useRef("");
    const location = useLocation();

    useEffect(() => {
        setSearch("");
    }, [location.pathname]);

    const handleLogout = () => {
        logout();
        navigate("/");
    }

    return (
        <nav className="border-b px-8 py-4 flex items-center justify-between gap-4">
            <Link to="/" className="text-xl font-bold">
                Bloop Bloop
            </Link>
            <div className="flex items-center flex-1 max-w-md relative gap-3">
                <Search className="absolute left-3 h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder="Search..."
                    className="pl-9"
                    value={search}
                    aria-label="Search"
                    onChange={e => {
                        setSearch(e.target.value);
                        searchRef.current = e.target.value;
                        const value = e.target.value.trim();
                        if (value) {
                            navigate(`/blogs?q=${encodeURIComponent(value)}`);
                        } else {
                            navigate("/blogs");
                        }
                    }}
                />
                <Button className="cursor-pointer" onClick={() => {
                    setSearch("");
                    navigate("/blogs");}}
                >
                    Clear
                </Button>
            </div>
            <div className="flex items-center gap-4">
                <Link to="/">
                    <Button className="cursor-pointer" variant="ghost">Blogs</Button>
                </Link>
                {token ? (
                    <>
                        <Link to="/blogs/new">
                            <Button className="cursor-pointer" variant="ghost">Create Blog</Button>
                        </Link>
                        <Link to={`/users/${userId}`}>
                            <Button className="cursor-pointer" variant="ghost">Profile</Button>
                        </Link>
                        <Link to="/my-activities">
                            <Button className="cursor-pointer" variant="ghost">My Activities</Button>
                        </Link>
                        <Button className="cursor-pointer" variant="destructive" onClick={handleLogout}>
                            Logout
                        </Button>
                    </>
                ) : (
                    <>
                        <Link to="/login">
                            <Button className="cursor-pointer" variant="ghost">Login</Button>
                        </Link>
                        <Link to="/register">
                            <Button className="cursor-pointer" variant="ghost">Register</Button>
                        </Link>
                    </>
                )}

            </div>
        </nav>
    );
}