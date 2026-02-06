"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader } from "lucide-react";

import { useAuth } from "@/contexts/AuthContext";

interface AuthGuardProps {
    children: React.ReactNode;
}

/**
 * Simple authentication guard for pages that don't need the MainLayout
 * (e.g., Sorting Ceremony, House Reveal)
 */
export const AuthGuard: React.FC<AuthGuardProps> = ({ children }) => {
    const { user, loading } = useAuth();
    const router = useRouter();
    const [hasRedirected, setHasRedirected] = useState(false);

    useEffect(() => {
        if (!loading && !user && !hasRedirected) {
            setHasRedirected(true);
            router.push("/sign-in");
        }
    }, [user, loading, router, hasRedirected]);

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-[#050510]">
                <div className="text-center">
                    <Loader className="h-8 w-8 animate-spin text-white mx-auto mb-4" />
                    <p className="text-white font-serif tracking-widest">SUMMONING...</p>
                </div>
            </div>
        );
    }

    if (!user) {
        return null; // or redirecting UI
    }

    return <>{children}</>;
};
