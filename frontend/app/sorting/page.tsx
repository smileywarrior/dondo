import { redirect } from "next/navigation";
import { getUserProgress } from "@/db/queries-firebase";
import { SortingClient } from "./sorting-client";

export const metadata = {
    title: "Sorting Ceremony | Mythos Academy",
    description: "Discover your house at the Mythos Academy.",
};

export default async function SortingPage() {
    const userProgress = await getUserProgress();

    if (userProgress?.house) {
        redirect("/courses");
    }

    return (
        <SortingClient />
    );
}
