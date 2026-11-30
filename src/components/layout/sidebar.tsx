"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { navItems } from "@/config/nav";
import { cn } from "@/lib/utils";

export interface SidebarProps {
  className?: string;
  isAdmin?: boolean;
  canManageSchool?: boolean;
}

export function Sidebar({
  className,
  isAdmin = false,
  canManageSchool = false,
}: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "w-64 flex flex-col h-screen border-r border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900",
        className
      )}
    >
      <div className="flex items-center h-16 px-6 border-b border-gray-200 dark:border-gray-800">
        <span className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
          SchoolApp
        </span>
      </div>
      <nav className="flex-1 overflow-y-auto p-4 space-y-1">
        {navItems
          .filter((item) => canManageSchool || ["/dashboard", "/settings"].includes(item.href))
          .filter((item) => item.href !== "/admins" || isAdmin)
          .map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/" && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors",
                isActive
                  ? "bg-blue-50 text-blue-700 font-medium dark:bg-blue-900/30 dark:text-blue-400"
                  : "text-gray-700 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white"
              )}
            >
              <span className="text-lg" aria-hidden="true">
                {item.icon}
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
