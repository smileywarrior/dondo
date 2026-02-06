"use client";

import type { PropsWithChildren } from "react";
import { usePathname } from "next/navigation";
import { Header } from "./header";

const AuthLayout = ({ children }: PropsWithChildren) => {
  const pathname = usePathname();
  const isAuthPage = pathname.includes("/sign-in") || pathname.includes("/sign-up");

  return (
    <div className="flex min-h-screen flex-col">
      {!isAuthPage && <Header />}

      <main className={`flex flex-1 flex-col ${!isAuthPage ? "items-center justify-center" : ""}`}>
        {children}
      </main>
    </div>
  );
};

export default AuthLayout;
