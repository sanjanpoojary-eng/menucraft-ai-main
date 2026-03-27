import { ReactNode, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface AuthGuardProps {
    children: ReactNode;
    requiredUserType?: "customer" | "restaurant_owner" | "admin";
    redirectTo?: string;
}

export const AuthGuard = ({
    children,
    requiredUserType,
    redirectTo = "/login"
}: AuthGuardProps) => {
    const [isAuthorized, setIsAuthorized] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const navigate = useNavigate();
    const { toast } = useToast();

    useEffect(() => {
        checkAuthorization();
    }, []);

    const checkAuthorization = async () => {
        try {
            const { data: { session } } = await supabase.auth.getSession();

            if (!session) {
                navigate(redirectTo);
                return;
            }

            // If no specific user type is required, just check authentication
            if (!requiredUserType) {
                setIsAuthorized(true);
                setIsLoading(false);
                return;
            }

            // Check user type
            const { data: profile, error } = await supabase
                .from("profiles")
                .select("user_type")
                .eq("id", session.user.id)
                .single();

            if (error) throw error;

            if (profile?.user_type !== requiredUserType) {
                toast({
                    title: "Access Denied",
                    description: `This area is for ${requiredUserType.replace("_", " ")}s only.`,
                    variant: "destructive",
                });

                // Redirect based on user type
                if (profile?.user_type === "customer") {
                    navigate("/");
                } else if (profile?.user_type === "restaurant_owner") {
                    navigate("/dashboard/home");
                } else if (profile?.user_type === "admin") {
                    navigate("/admin/dashboard");
                } else {
                    navigate(redirectTo);
                }
                return;
            }

            setIsAuthorized(true);
        } catch (error) {
            console.error("Authorization error:", error);
            navigate(redirectTo);
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    return isAuthorized ? <>{children}</> : null;
};
