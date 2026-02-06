import { getUserProgress } from "@/db/queries-firebase";
import { HouseClient } from "./house-client";
import { redirect } from "next/navigation";

export const metadata = {
    title: "My House | Mythos Academy",
};

export default async function HousePage() {
    const userProgressData = await getUserProgress();

    if (!userProgressData || !userProgressData.house) {
        redirect("/sorting");
    }

    return <HouseClient houseName={userProgressData.house} />;
}
