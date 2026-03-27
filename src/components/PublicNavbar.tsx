
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { User, Store, LogOut, Menu } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export const PublicNavbar = () => {
    const { user, userType, loading: authLoading } = useAuth();
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        navigate('/');
    };

    const NavLinks = () => (
        <>
            <Link to="/restaurants" className="text-gray-600 hover:text-orange-500 transition-colors font-medium">Restaurants</Link>
            <Link to="/services" className="text-gray-600 hover:text-orange-500 transition-colors font-medium">Services</Link>
            <Link to="/pricing" className="text-gray-600 hover:text-orange-500 transition-colors font-medium">Pricing</Link>
        </>
    );

    return (
        <nav className="bg-white shadow-sm border-b sticky top-0 z-50">
            <div className="container mx-auto px-4 py-3">
                <div className="flex items-center justify-between">
                    {/* Logo */}
                    <Link to="/" className="flex items-center space-x-2">
                        <img src="/menucraft_lighttheam_logo.png" alt="MenuCraft Logo" className="h-10 w-auto" />
                        <span className="text-2xl font-bold text-gray-900">MenuCraft</span>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center space-x-8">
                        <NavLinks />

                        {authLoading ? (
                            <div className="flex items-center space-x-4">
                                <Skeleton className="h-9 w-20 bg-gray-200" />
                                <Skeleton className="h-9 w-24 bg-orange-200" />
                            </div>
                        ) : (
                            <>
                                {user ? (
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" className="flex items-center gap-2">
                                                <User className="h-4 w-4" />
                                                <span className="max-w-[100px] truncate">{user.email?.split('@')[0]}</span>
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end" className="w-56">
                                            <DropdownMenuLabel>My Account</DropdownMenuLabel>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem onClick={() => {
                                                if (userType === 'restaurant_owner') {
                                                    navigate('/dashboard/profile');
                                                } else {
                                                    // Default to customer behavior or profile
                                                    // navigate('/profile'); 
                                                    alert('Customer profile page coming soon!');
                                                }
                                            }}>
                                                <User className="mr-2 h-4 w-4" />
                                                Profile
                                            </DropdownMenuItem>
                                            {userType === 'restaurant_owner' && (
                                                <DropdownMenuItem onClick={() => navigate('/dashboard/home')}>
                                                    <Store className="mr-2 h-4 w-4" />
                                                    Dashboard
                                                </DropdownMenuItem>
                                            )}
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem onClick={handleSignOut}>
                                                <LogOut className="mr-2 h-4 w-4" />
                                                Sign Out
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                ) : (
                                    <div className="flex items-center gap-4">
                                        <Link to="/login" className="text-gray-600 hover:text-orange-500 transition-colors font-medium">Sign In</Link>
                                        <Button className="bg-orange-500 hover:bg-orange-600 transition-colors">
                                            <Link to="/register">Get Started</Link>
                                        </Button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>

                    {/* Mobile Menu */}
                    <div className="md:hidden">
                        <Sheet open={isOpen} onOpenChange={setIsOpen}>
                            <SheetTrigger asChild>
                                <Button variant="ghost" size="icon">
                                    <Menu className="h-6 w-6" />
                                </Button>
                            </SheetTrigger>
                            <SheetContent side="right">
                                <div className="flex flex-col space-y-6 mt-6">
                                    <div className="flex flex-col space-y-4">
                                        <Link to="/restaurants" onClick={() => setIsOpen(false)} className="text-lg font-medium text-gray-900">Restaurants</Link>
                                        <Link to="/services" onClick={() => setIsOpen(false)} className="text-lg font-medium text-gray-900">Services</Link>
                                        <Link to="/pricing" onClick={() => setIsOpen(false)} className="text-lg font-medium text-gray-900">Pricing</Link>
                                    </div>

                                    <div className="border-t pt-6">
                                        {user ? (
                                            <div className="space-y-4">
                                                <div className="font-medium text-gray-500">Signed in as {user.email}</div>
                                                {userType === 'restaurant_owner' && (
                                                    <Button variant="outline" className="w-full justify-start" onClick={() => navigate('/dashboard/home')}>
                                                        <Store className="mr-2 h-4 w-4" />
                                                        Dashboard
                                                    </Button>
                                                )}
                                                <Button variant="ghost" className="w-full justify-start text-red-500" onClick={handleSignOut}>
                                                    <LogOut className="mr-2 h-4 w-4" />
                                                    Sign Out
                                                </Button>
                                            </div>
                                        ) : (
                                            <div className="grid gap-3">
                                                <Button variant="outline" className="w-full" asChild>
                                                    <Link to="/login">Sign In</Link>
                                                </Button>
                                                <Button className="bg-orange-500 hover:bg-orange-600 w-full" asChild>
                                                    <Link to="/register">Get Started</Link>
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </SheetContent>
                        </Sheet>
                    </div>
                </div>
            </div>
        </nav>
    );
};
