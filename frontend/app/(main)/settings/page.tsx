"use client";

import { useAuth } from "@/contexts/AuthContext";
import { StickyWrapper } from "@/components/sticky-wrapper";
import { FeedWrapper } from "@/components/feed-wrapper";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { Moon, Sun, Sparkles } from "lucide-react";
import { HOUSES } from "@/db/mock-data";

const SettingsPage = () => {
    const { user, logout, updateUserProfile } = useAuth();
    const router = useRouter();
    const [theme, setTheme] = useState<"light" | "dark">("light");

    // Profile editing states
    const [isEditing, setIsEditing] = useState(false);
    const [newName, setNewName] = useState(user?.displayName || "");
    const [newPhoto, setNewPhoto] = useState(user?.photoURL || "");
    const [isSaving, setIsSaving] = useState(false);

    // House sorting
    const handleResort = async () => {
        setIsSaving(true);
        try {
            const randomHouse = HOUSES[Math.floor(Math.random() * HOUSES.length)].name;
            await updateUserProfile(undefined, undefined, randomHouse);
            toast.success(`You have been sorted into ${randomHouse}! ✨`);
        } catch (error) {
            toast.error("The Sorting Hat is currently resting. Try again later.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            await updateUserProfile(newName, newPhoto);
            toast.success("Profile updated successfully!");
            setIsEditing(false);
        } catch (error) {
            toast.error("Failed to update profile");
        } finally {
            setIsSaving(false);
        }
    };

    useEffect(() => {
        // Initialize theme from localStorage or system preference
        const savedTheme = localStorage.getItem("theme");
        if (savedTheme === "dark" || savedTheme === "light") {
            setTheme(savedTheme);
            if (savedTheme === "dark") {
                document.documentElement.classList.add("dark");
            } else {
                document.documentElement.classList.remove("dark");
            }
        } else {
            const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
            setTheme(systemPrefersDark ? "dark" : "light");
            if (systemPrefersDark) {
                document.documentElement.classList.add("dark");
            }
        }
    }, []);

    const toggleTheme = () => {
        const newTheme = theme === "light" ? "dark" : "light";
        setTheme(newTheme);
        localStorage.setItem("theme", newTheme);

        if (newTheme === "dark") {
            document.documentElement.classList.add("dark");
            toast.success("Dark Mode Enabled");
        } else {
            document.documentElement.classList.remove("dark");
            toast.success("Light Mode Enabled");
        }
    };

    // Handle support/contact
    const handleSupport = () => {
        window.location.href = "mailto:support@srishanmugha.edu.in";
    };

    const handleLogout = async () => {
        try {
            await logout();
            router.push("/");
        } catch (error) {
            toast.error("Failed to log out");
        }
    };

    return (
        <div className="flex flex-row-reverse gap-[48px] px-6">
            <StickyWrapper>
                <div className="sidebar-glass rounded-xl p-6 space-y-6">
                    <h2 className="text-xl font-bold text-white mb-4">Quick Actions</h2>
                    <div className="space-y-4">
                        <button
                            onClick={() => router.push("/learn")}
                            className="w-full flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-white"
                        >
                            <Image src="/learn.svg" alt="Learn" width={24} height={24} />
                            <span className="font-semibold">Back to Learning</span>
                        </button>
                        <button
                            onClick={handleSupport}
                            className="w-full flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-white"
                        >
                            <span className="text-xl">📧</span>
                            <span className="font-semibold">Contact Support</span>
                        </button>
                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-3 p-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 transition-colors text-rose-400"
                        >
                            <span className="text-xl">🚪</span>
                            <span className="font-semibold">Sign Out</span>
                        </button>
                    </div>
                </div>
            </StickyWrapper>

            <FeedWrapper>
                <div className="flex flex-col gap-6">
                    <h1 className="text-3xl font-bold text-white mb-6">Account Settings</h1>

                    <div className="w-full space-y-6">
                        <div className="sidebar-glass rounded-2xl p-8">
                            {!isEditing ? (
                                <>
                                    <div className="flex items-center gap-6 mb-8">
                                        <div className="relative h-20 w-20">
                                            <Image
                                                src={user?.photoURL || "/mascot.svg"}
                                                alt="Profile"
                                                fill
                                                className="rounded-full object-cover border-2 border-white/20"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <h2 className="text-2xl font-bold text-white">{user?.displayName || "User"}</h2>
                                            <p className="text-white/60">{user?.email}</p>
                                        </div>
                                    </div>

                                    <div className="bg-white/5 rounded-xl p-6 border border-white/10">
                                        <h3 className="text-xl font-bold text-white mb-4">Manage Account</h3>
                                        <p className="text-white/70 mb-6 font-medium">
                                            Manage your account details and preferences.
                                        </p>

                                        <div className="space-y-4">
                                            <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex justify-between items-center text-white">
                                                <div>
                                                    <p className="font-semibold">Email</p>
                                                    <p className="text-sm text-white/50">{user?.email}</p>
                                                </div>
                                                <Button variant="sidebarOutline" className="text-xs h-8 text-white/80 border-white/20">
                                                    Current
                                                </Button>
                                            </div>

                                            <Button variant="primary" className="w-full" onClick={() => setIsEditing(true)}>
                                                Edit Profile
                                            </Button>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <form onSubmit={handleUpdateProfile} className="space-y-6">
                                    <h3 className="text-2xl font-bold text-white mb-6">Edit Profile</h3>

                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-white/60">Display Name</label>
                                        <input
                                            type="text"
                                            value={newName}
                                            onChange={(e) => setNewName(e.target.value)}
                                            className="w-full bg-white/5 border border-white/20 rounded-xl p-3 text-white focus:outline-none focus:border-red-500 transition-colors"
                                            placeholder="Enter your name"
                                            required
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-white/60">Photo URL</label>
                                        <input
                                            type="url"
                                            value={newPhoto}
                                            onChange={(e) => setNewPhoto(e.target.value)}
                                            className="w-full bg-white/5 border border-white/20 rounded-xl p-3 text-white focus:outline-none focus:border-red-500 transition-colors"
                                            placeholder="https://example.com/photo.jpg"
                                        />
                                    </div>

                                    <div className="flex gap-4 pt-4">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            className="flex-1 text-white hover:bg-white/10"
                                            onClick={() => setIsEditing(false)}
                                        >
                                            Cancel
                                        </Button>
                                        <Button
                                            type="submit"
                                            variant="secondary"
                                            className="flex-1"
                                            disabled={isSaving}
                                        >
                                            {isSaving ? "Saving..." : "Save Changes"}
                                        </Button>
                                    </div>
                                </form>
                            )}
                        </div>

                        <div className="sidebar-glass rounded-2xl p-8 mt-6">
                            <h3 className="text-xl font-bold text-white mb-4">Magical House Sorting</h3>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
                                    <div>
                                        <h4 className="font-semibold text-white italic font-garamond text-lg">The Sorting Hat</h4>
                                        <p className="text-sm text-white/60">Not happy with your house? Let the Hat decide again.</p>
                                    </div>
                                    <Button
                                        onClick={handleResort}
                                        disabled={isSaving}
                                        variant="primary"
                                        className="bg-emerald-600 hover:bg-emerald-500 border-none shadow-lg shadow-emerald-900/40"
                                    >
                                        <Sparkles className="mr-2 h-4 w-4" />
                                        Randomize
                                    </Button>
                                </div>

                                <div className="space-y-3">
                                    <p className="text-sm font-medium text-white/60 uppercase tracking-widest">Or choose your destiny manually:</p>
                                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                                        {HOUSES.map((house) => (
                                            <button
                                                key={house.name}
                                                onClick={() => {
                                                    updateUserProfile(undefined, undefined, house.name);
                                                    toast.success(`Welcome to ${house.name} House! ✨`);
                                                }}
                                                className="flex flex-col items-center gap-2 p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-emerald-500/50 transition-all group"
                                            >
                                                <span className="text-2xl group-hover:scale-110 transition-transform">{house.icon}</span>
                                                <span className="text-xs font-bold text-white uppercase tracking-tighter">{house.name}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="sidebar-glass rounded-2xl p-8 mt-6">
                            <h3 className="text-xl font-bold text-white mb-4">App Preferences</h3>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
                                    <div>
                                        <h4 className="font-semibold text-white">Sound Effects</h4>
                                        <p className="text-sm text-white/60">Enable engaging sound effects during lessons</p>
                                    </div>
                                    <div className="h-6 w-11 bg-green-500 rounded-full relative cursor-pointer" onClick={() => toast.success("Sound settings saved")}>
                                        <div className="absolute top-1 right-1 h-4 w-4 bg-white rounded-full shadow-md"></div>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
                                    <div>
                                        <h4 className="font-semibold text-white">Dark Mode</h4>
                                        <p className="text-sm text-white/60">
                                            {theme === "dark" ? "Dark mode is active" : "Light mode is active"}
                                        </p>
                                    </div>
                                    <button
                                        onClick={toggleTheme}
                                        className={`relative h-8 w-14 rounded-full transition-colors duration-300 focus:outline-none ${theme === "dark" ? "bg-indigo-600" : "bg-neutral-600"}`}
                                    >
                                        <span
                                            className={`absolute top-1 left-1 flex h-6 w-6 items-center justify-center rounded-full bg-white shadow-md transition-transform duration-300 ${theme === "dark" ? "translate-x-6" : "translate-x-0"}`}
                                        >
                                            {theme === "dark" ? (
                                                <Moon className="h-4 w-4 text-indigo-600" />
                                            ) : (
                                                <Sun className="h-4 w-4 text-amber-500" />
                                            )}
                                        </span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </FeedWrapper>
        </div>
    );
};

export default SettingsPage;
