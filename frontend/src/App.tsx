import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import BLogsPage from "./pages/BlogsPage";
import Navbar from "@/components/Navbar";
import RegisterPage from "@/pages/RegisterPage";
import ProfilePage from "@/pages/ProfilePage";
import LoginPage from "@/pages/LoginPage";
import BlogPage from "@/pages/BlogPage";
import CreateBlogPage from "@/pages/CreateBlogPage";
import ScrollToTop from "@/components/ScrollToTop";
import { AuthProvider } from "@/context/AuthContext";
import MyActivitiesPage from "@/pages/MyActivitiesPage";
import EditProfilePage from "@/pages/EditProfilePage";
import PublicRoute from "@/components/PublicRoute";


function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <ScrollToTop />
                <Navbar />
                <AppRoutes />
            </BrowserRouter>
        </AuthProvider>
    );
}

function AppRoutes() {
    const location = useLocation();

    return (
        <Routes>
            <Route path="/" element={<BLogsPage />} />
            <Route path="/blogs" element={<BLogsPage />} />
            <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
            <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
            <Route path="/users/:id" element={<ProfilePage />} />
            <Route path="/blogs/:id" element={<BlogPage />} />
            <Route path="/blogs/new" element={<CreateBlogPage key={location.pathname} />} />
            <Route path="/blogs/:id/edit" element={<CreateBlogPage key={location.pathname} />} />
            <Route path="/my-activities" element={<MyActivitiesPage />} />
            <Route path="/users/:id/edit" element={<EditProfilePage />} />
        </Routes>
    );
}

export default App;