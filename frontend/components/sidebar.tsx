"use client";

import { cn } from "@/lib/utils";

import { SidebarItem } from "@/components/sidebar-item";
import { SriShanmughaLogo } from "@/components/sri-shanmugha-logo";
import { HOUSES } from "@/db/mock-data";

type SidebarProps = {
  className?: string;
  userProgress?: any;
};

export const Sidebar = ({ className, userProgress }: SidebarProps) => {
  let currentUserHouseName = userProgress?.house;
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
    <div
      className={cn(
        "flex h-full w-full flex-col border-r-2 sidebar-glass relative",
        isSlytherin && "house-slytherin",
        className
      )}
    >
      {isSlytherin && <div className="accent-glow" />}

      <div className="pt-8 pl-6 relative z-10">
        <SriShanmughaLogo />
      </div>

      <div className="flex flex-1 flex-col gap-y-2 p-4 relative z-10">
        <SidebarItem
          label="Courses"
          href="/courses"
          iconSrc="/sri-shanmugha-icon.svg"
        />
        <SidebarItem label="Learn" href="/learn" iconSrc="/learn.svg" />
        <SidebarItem
          label="Leaderboard"
          href="/leaderboard"
          iconSrc="/leaderboard.svg"
        />
        <SidebarItem label="Quests" href="/quests" iconSrc="/quests.svg" />
        <SidebarItem label="Store" href="/store" iconSrc="/shop.svg" />
        <SidebarItem
          label="Study Material"
          href="/shop"
          iconSrc="/material.svg"
        />
        <SidebarItem
          label="Analytics"
          href="/analytics"
          iconSrc="/analytics.svg"
        />
        <SidebarItem label="Settings" href="/settings" iconSrc="/learn.svg" />
      </div>
    </div>
  );
};
