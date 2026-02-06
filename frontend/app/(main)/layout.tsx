import type { PropsWithChildren } from "react";
import { getUserProgress } from "@/db/queries-firebase";
import { PersistentFrame } from "@/components/layout/persistent-frame";
import { MainHeader } from "@/components/layout/main-header";
import { MobileHeader } from "@/components/mobile-header";
import { Sidebar } from "@/components/sidebar";
import { ProtectedRoute } from "@/components/protected-route";
import { FloatingChatbot } from "@/components/floating-chatbot";

import { cn } from "@/lib/utils";
import { HOUSES } from "@/db/mock-data";

const MainLayout = async ({ children }: PropsWithChildren) => {
  const userProgressData = getUserProgress();
  const [userProgress] = await Promise.all([userProgressData]);

  // House calculation logic matching ProtectedRoute
  let currentUserHouseName = (userProgress as any)?.house;

  // ONLY use fallback if userProgress is present but missing house field (Legacy User)
  const isLegacy = userProgress &&
    (userProgress as any).hearts !== undefined &&
    (!currentUserHouseName || currentUserHouseName === null) &&
    (Number(userProgress.points) > 0 || userProgress.activeCourseId);

  if (isLegacy) {
    const effectiveId = userProgress.userId;
    if (effectiveId) {
      const charSum = effectiveId.split('').reduce((acc: number, char: string) => acc + char.charCodeAt(0), 0);
      currentUserHouseName = HOUSES[charSum % HOUSES.length].name;
    }
  }

  // Normalize for consistent matching
  if (currentUserHouseName) {
    const match = HOUSES.find(h => h.name.toLowerCase() === currentUserHouseName.toLowerCase());
    if (match) currentUserHouseName = match.name;
  }

  const isSlytherin = currentUserHouseName === "Slytherin";

  return (
    <ProtectedRoute userProgress={userProgress}>
      <div className={cn("min-h-screen flex flex-col", isSlytherin && "house-slytherin font-garamond")}>
        {isSlytherin && <div className="accent-glow fixed inset-0 pointer-events-none z-0" />}
        <PersistentFrame
          leftZone={<Sidebar userProgress={userProgress} className="hidden lg:flex" />}
          centerZone={
            <div className="flex flex-col relative z-10">
              <MainHeader userProgress={userProgress} />
              <div className="pt-6 lg:pt-0">
                {children}
              </div>
            </div>
          }
        />
        <div className="lg:hidden relative z-10">
          <MobileHeader userProgress={userProgress} />
        </div>
        <FloatingChatbot />
      </div>
    </ProtectedRoute>
  );
};

export default MainLayout;

