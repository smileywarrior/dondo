"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCcw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        // Log the error to an error reporting service
        console.error("Courses Page Error:", error);
    }, [error]);

    return (
        <div className="flex h-[80vh] w-full flex-col items-center justify-center space-y-8 px-4 text-center">
            <div className="relative">
                <div className="absolute -inset-1 rounded-full bg-red-500/20 blur-2xl animate-pulse" />
                <div className="relative bg-white/5 border border-white/10 p-6 rounded-full">
                    <AlertTriangle className="h-16 w-16 text-amber-500" />
                </div>
            </div>

            <div className="space-y-3 max-w-md">
                <h1 className="text-3xl font-bold tracking-tight text-white">
                    Magical Connection Interrupted
                </h1>
                <p className="text-neutral-400 text-lg">
                    We encountered an issue while fetching your magical progress. This might be a temporary disturbance in the network.
                </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 w-full max-w-sm">
                <Button
                    onClick={() => reset()}
                    variant="secondary"
                    className="flex-1 flex items-center justify-center gap-2 h-12 text-lg font-bold"
                >
                    <RefreshCcw className="h-5 w-5" />
                    Try Again
                </Button>
                <Link href="/" className="flex-1">
                    <Button
                        variant="ghost"
                        className="w-full flex items-center justify-center gap-2 h-12 text-lg font-bold text-neutral-400 hover:text-white"
                    >
                        <Home className="h-5 w-5" />
                        Go Home
                    </Button>
                </Link>
            </div>

            <div className="pt-8 text-xs text-neutral-600 font-mono">
                Error ID: {error.digest || "unknown_disturbance"}
            </div>
        </div>
    );
}
