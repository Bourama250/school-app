"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

export interface TopbarProps {
  className?: string;
  userName: string | null;
  email: string;
}

export function Topbar({ className, userName, email }: TopbarProps) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  const initials = (userName || email)
    .split(/[\s@]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  async function signOut() {
    setSigningOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  }

  return (
    <header
      className={cn(
        "flex items-center justify-between h-16 px-6 border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900",
        className
      )}
    >
      {/* Search placeholder */}
      <div className="flex items-center w-full max-w-xs">
        <div className="relative w-full">
          <span
            className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400 text-sm"
            aria-hidden="true"
          >
            🔍
          </span>
          <input
            type="text"
            placeholder="Search..."
            readOnly
            className="w-full rounded-lg border border-gray-300 bg-gray-50 py-1.5 pl-9 pr-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:placeholder-gray-500"
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div
          className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-xs font-medium text-white select-none"
          title={userName || email}
        >
          {initials}
        </div>
        <span className="hidden text-sm text-gray-700 sm:inline dark:text-gray-300">{userName || email}</span>
        <button
          type="button"
          onClick={signOut}
          disabled={signingOut}
          className="rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
        >
          {signingOut ? "Signing out…" : "Sign out"}
        </button>
      </div>
    </header>
  );
}
