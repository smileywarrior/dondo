import type { PropsWithChildren } from "react";
import { FloatingChatbot } from "@/components/floating-chatbot";
import { getUserProgress } from "@/db/queries-firebase";
import { HOUSES } from "@/db/mock-data";
import { cn } from "@/lib/utils";

const LessonLayout = async ({ children }: PropsWithChildren) => {
  const userProgress = await getUserProgress();

  // House calculation logic
  let currentUserHouseName = (userProgress as any)?.house;
  if (!currentUserHouseName && userProgress?.userId) {
    const charSum = userProgress.userId.split('').reduce((acc: number, char: string) => acc + char.charCodeAt(0), 0);
    currentUserHouseName = HOUSES[charSum % HOUSES.length].name;
  }

  // Normalize for consistent matching
  if (currentUserHouseName) {
    const match = HOUSES.find(h => h.name.toLowerCase() === currentUserHouseName.toLowerCase());
    if (match) currentUserHouseName = match.name;
  }

  const isSlytherin = currentUserHouseName === "Slytherin";

  return (
    <div className={cn("flex min-h-screen flex-col bg-background", isSlytherin && "house-slytherin font-garamond")}>
      {isSlytherin && <div className="accent-glow fixed inset-0 pointer-events-none z-0" />}
      <div className="flex flex-1 flex-col relative z-10">{children}</div>
      <FloatingChatbot />
    </div>
  );
};



export default LessonLayout;
