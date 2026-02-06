import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

import { FeedWrapper } from "@/components/feed-wrapper";
import { StickyWrapper } from "@/components/sticky-wrapper";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { UserProgress } from "@/components/user-progress";
import { getUserProgress, getUserSubscription, getLeaderboardStats } from "@/db/queries-firebase";
import { HOUSES } from "@/db/mock-data";
import { cn } from "@/lib/utils";

type Props = {
  searchParams: {
    tab?: string;
  };
};

const LeaderboardPage = async ({ searchParams }: Props) => {
  const activeTab = searchParams.tab || "global";

  const userProgressData = getUserProgress();
  const userSubscriptionData = getUserSubscription();
  const leaderboardStatsData = getLeaderboardStats();

  const [
    userProgress,
    userSubscription,
    leaderboardStats,
  ] = await Promise.all([
    userProgressData,
    userSubscriptionData,
    leaderboardStatsData,
  ]);

  const { users = [], topTen = [], clans = [] } = leaderboardStats || {};


  if (!userProgress) {
    redirect("/courses");
  }

  // Use the persisted house if available, otherwise fall back to deterministic calculation (for legacy users)
  let currentUserHouseName = (userProgress as any).house;

  // Normalize house name case
  if (currentUserHouseName) {
    const match = HOUSES.find(h => h.name.toLowerCase() === currentUserHouseName.toLowerCase());
    if (match) currentUserHouseName = match.name;
  }

  // If house is 'undefined' or empty in DB, try the deterministic fallback OR default to 'crimson'
  if (!currentUserHouseName) {
    // Legacy fallback logic
    const charSum = userProgress.userId.split('').reduce((acc: number, char: string) => acc + char.charCodeAt(0), 0);
    currentUserHouseName = HOUSES[charSum % HOUSES.length].name;
  }



  const currentUserHouse = HOUSES.find(h => h.name === currentUserHouseName) || HOUSES[0];

  // Filter leaderboard based on active tab
  let leaderboard = topTen;
  if (activeTab === "clan_members") {
    leaderboard = users.filter((u: any) => u.house === currentUserHouseName);
  } else if (activeTab === "global") {
    // Ensure current user is visible in Global list
    const userInTopTen = topTen.find((u: any) => u.userId === userProgress.userId);
    if (!userInTopTen) {
      const currentUserStats = users.find((u: any) => u.userId === userProgress.userId);
      if (currentUserStats) {
        leaderboard = [...topTen, currentUserStats];
      }
    }
  }

  // Helper to get house info
  const getHouseInfo = (houseName: string) => {
    return HOUSES.find(h => h.name === houseName) || HOUSES[0];
  };

  const renderTabs = () => (
    <div className="flex w-full gap-x-2 mb-6 bg-white/5 p-1 rounded-xl">
      <Link
        href="/leaderboard?tab=global"
        className={`flex-1 text-center py-2 rounded-lg font-bold transition-all ${activeTab === 'global' ? 'bg-blue-500 text-white shadow-lg' : 'text-neutral-400 hover:text-white'}`}
      >
        Global
      </Link>
      <Link
        href="/leaderboard?tab=clan_members"
        className={`flex-1 text-center py-2 rounded-lg font-bold transition-all ${activeTab === 'clan_members' ? 'bg-blue-500 text-white shadow-lg' : 'text-neutral-400 hover:text-white'}`}
      >
        My House
      </Link>
      <Link
        href="/leaderboard?tab=clan"
        className={`flex-1 text-center py-2 rounded-lg font-bold transition-all ${activeTab === 'clan' ? 'bg-blue-500 text-white shadow-lg' : 'text-neutral-400 hover:text-white'}`}
      >
        Standings
      </Link>
    </div>
  );


  return (
    <FeedWrapper>
      <div className="flex w-full flex-col items-center">
        <Image
          src="/leaderboard.svg"
          alt="Leaderboard"
          height={90}
          width={90}
          className="mb-6"
        />

        <h1 className="text-center text-2xl font-bold text-white mb-2">
          {activeTab === 'clan' ? 'Clan Standings' : 'Leaderboard'}
        </h1>
        <p className="mb-6 text-center text-lg text-neutral-400">
          {activeTab === 'clan' ? 'Which house will reign supreme?' : 'See where you stand among other learners in the community.'}
        </p>

        {renderTabs()}

        <Separator className="mb-4 h-0.5 rounded-full bg-border" />

        {activeTab === 'clan' ? (
          <div className="w-full space-y-4">
            {clans.map((clan, i) => (
              <div
                key={clan.name}
                className="flex w-full items-center rounded-xl p-4 border border-white/10 bg-white/5 hover:bg-white/10 transition-all group"
              >
                <p className="mr-6 font-bold text-2xl text-neutral-500 group-hover:text-amber-500 transition-colors">
                  {i + 1}
                </p>
                <div
                  className="h-14 w-14 rounded-full flex items-center justify-center text-3xl mr-6 shadow-xl"
                  style={{ backgroundColor: clan.color + '20', border: `2px solid ${clan.color}` }}
                >
                  {clan.icon}
                </div>
                <div className="flex-1">
                  <p className="font-bold text-xl text-white">
                    House {clan.name}
                  </p>
                  <p className="text-sm text-neutral-400">
                    {clan.memberCount} Members
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-lg text-blue-400">
                    {clan.points.toLocaleString()}
                  </p>
                  <p className="text-xs text-neutral-500 uppercase tracking-widest">
                    Total XP
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="w-full space-y-2">
            {leaderboard.map((user, i) => {
              const house = getHouseInfo(user.house);
              const houseClass =
                house.name === "Slytherin" ? "house-slytherin" :
                  house.name === "Crimson" ? "house-gryffindor" :
                    house.name === "Sapphire" ? "house-ravenclaw" :
                      house.name === "Amber" ? "house-hufflepuff" : "";

              return (
                <div
                  key={user.userId}
                  className={cn(
                    "flex w-full items-center rounded-xl p-4 px-6 transition-all border relative overflow-hidden",
                    houseClass,
                    user.userId === userProgress.userId ? 'ring-2 ring-white/20 shadow-2xl' : 'border-white/5'
                  )}
                >
                  {house.name === "Slytherin" && <div className="accent-glow" />}

                  <p className={cn(
                    "mr-6 font-bold text-2xl min-w-[30px]",
                    house.name === "Slytherin" ? "text-emerald-400 font-cinzel" : "text-amber-500"
                  )}>
                    {i + 1}
                  </p>

                  <div className="relative z-10">
                    <Avatar className="h-14 w-14 border-2 border-white/20 shadow-2xl">
                      <AvatarImage
                        src={user.userImageSrc || "/mascot.svg"}
                        className="object-cover"
                      />
                    </Avatar>
                    <div
                      className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full flex items-center justify-center text-lg border-2 border-background shadow-2xl transform hover:scale-110 transition-transform"
                      style={{ backgroundColor: house.color }}
                      title={`House ${house.name}`}
                    >
                      {house.icon}
                    </div>
                  </div>

                  <div className="ml-6 flex-1 z-10">
                    <p className={cn(
                      "font-bold text-xl text-white group-hover:text-emerald-300 transition-colors flex items-center gap-x-2",
                      house.name === "Slytherin" ? "font-garamond italic" : ""
                    )}>
                      {user.userName}
                      {user.userId === userProgress.userId && (
                        <span className="text-[10px] bg-white/20 backdrop-blur-md px-2 py-0.5 rounded-full uppercase tracking-widest border border-white/10">You</span>
                      )}
                    </p>
                    <p className={cn(
                      "text-sm font-bold tracking-widest uppercase mt-1",
                      house.name === "Slytherin" ? "text-emerald-500 font-cinzel" : ""
                    )} style={{ color: house.name !== "Slytherin" ? house.color : undefined }}>
                      {house.name} House
                    </p>
                  </div>

                  <div className="text-right z-10">
                    <p className={cn(
                      "font-bold text-2xl text-white",
                      house.name === "Slytherin" ? "font-cinzel text-emerald-100" : ""
                    )}>
                      {user.points.toLocaleString()}
                    </p>
                    <p className="text-[10px] text-white/50 uppercase tracking-[0.2em] font-bold">
                      Stored XP
                    </p>
                  </div>
                </div>
              );
            })}
            {leaderboard.length === 0 && (
              <div className="text-center py-10">
                <p className="text-neutral-500">No data found in Firebase for this category.</p>
              </div>
            )}
          </div>
        )}

      </div>
    </FeedWrapper>
  );
};

export default LeaderboardPage;

