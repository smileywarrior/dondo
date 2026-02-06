"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Loader, Sparkles } from "lucide-react";

import { useAuth } from "@/contexts/AuthContext";
import { HOUSES } from "@/db/mock-data";

interface ProtectedRouteProps {
  children: React.ReactNode;
  userProgress?: any; // Allowing loose type to match what's passed from Layout
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, userProgress }) => {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [hasRedirected, setHasRedirected] = useState(false);

  useEffect(() => {
    // 1. Auth Check
    if (!loading && !user && !hasRedirected && pathname !== "/sign-in") {
      setHasRedirected(true);
      router.push("/sign-in");
      return;
    }

    // 2. Sorting Ceremony Check (House Guard)
    // If we are in the main app (wrapped by this ProtectedRoute),
    // and the user has NO house, they must go to /sorting.
    if (!loading && user && pathname !== "/sorting" && pathname !== "/house") {
      let hasHouse = userProgress?.house;

      // Fallback logic: ONLY apply to legacy users (who have progress but no house field)
      // A legacy user is one who has hearts/points history but specifically missing the house key.
      // Brand new users (points === 0) should NOT get a fallback.
      const isLegacy = userProgress &&
        userProgress.hearts !== undefined &&
        (userProgress.house === undefined || userProgress.house === null) &&
        (Number(userProgress.points) > 0 || userProgress.activeCourseId);

      if (!hasHouse && isLegacy) {
        const effectiveId = userProgress.userId || user.uid;
        const charSum = effectiveId.split('').reduce((acc: number, char: string) => acc + char.charCodeAt(0), 0);
        hasHouse = HOUSES[charSum % HOUSES.length].name;
      }

      // If we are SURE they don't have a house (either null, undefined, or missing record), redirect.
      // We no longer wait for userProgress to be non-null to avoid getting stuck.
      if (!hasHouse && !hasRedirected) {
        setHasRedirected(true);
        router.push("/sorting");
        return;
      }
    }
  }, [user, loading, router, hasRedirected, userProgress, pathname]);

  // Show loading while authentication is being determined
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#050510]">
        <div className="text-center space-y-4">
          <div className="relative inline-block">
            <div className="absolute inset-0 bg-indigo-500/20 blur-xl rounded-full animate-pulse" />
            <Sparkles className="h-12 w-12 text-indigo-400 animate-pulse relative z-10 mx-auto" />
          </div>
          <p className="text-white font-serif tracking-[0.2em] uppercase text-sm animate-pulse">
            Consulting the archives...
          </p>
        </div>
      </div>
    );
  }

  // Don't render anything if user is not authenticated
  // (will redirect in useEffect)
  if (!user) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#050510]">
        <div className="text-center space-y-4">
          <Loader className="h-10 w-10 animate-spin text-indigo-500 mx-auto" />
          <p className="text-indigo-300 font-medium tracking-wide">
            Securing your session...
          </p>
        </div>
      </div>
    );
  }

  // 3. House Guard (BLOCK RENDER)
  // If user is logged in, but has NO house and no legacy fallback -> Do NOT render children.
  // Instead show a loader (while the useEffect redirects them to /sorting).

  const isLegacy = userProgress &&
    userProgress.hearts !== undefined &&
    (userProgress.house === undefined || userProgress.house === null) &&
    (Number(userProgress.points) > 0 || userProgress.activeCourseId);

  let currentHouse = userProgress?.house;

  if (!currentHouse && isLegacy) {
    const effectiveId = userProgress.userId || user.uid;
    const charSum = effectiveId.split('').reduce((acc: number, char: string) => acc + char.charCodeAt(0), 0);
    currentHouse = HOUSES[charSum % HOUSES.length].name;
  }

  // If no house and we're not already on a sorting/house page -> show transition loader
  if (!currentHouse && pathname !== "/sorting" && pathname !== "/house") {
    return (
      <div className="flex h-screen items-center justify-center bg-[#050510]">
        <div className="text-center">
          <Loader className="h-8 w-8 animate-spin text-white mx-auto mb-4" />
          <p className="text-white font-serif tracking-widest uppercase">Initializing Ceremony...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};