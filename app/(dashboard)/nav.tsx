"use client";

import { useState } from "react";
import Link from "next/link";
import { signOut } from "@/lib/actions/auth";

const LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/inventory", label: "Inventory" },
  { href: "/scan", label: "Scan" },
  { href: "/notifications", label: "Notifications" },
  { href: "/settings", label: "Settings" },
  { href: "/settings/team", label: "Team" },
];

function NotificationBadge({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <span className="ml-1 rounded-full bg-red-600 px-1.5 py-0.5 text-xs text-white">
      {count}
    </span>
  );
}

export function DashboardNav({ unreadCount }: { unreadCount: number }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="rounded bg-gray-800 px-3 py-1.5 text-sm text-gray-200 sm:hidden"
        aria-label="Toggle menu"
        aria-expanded={open}
      >
        {open ? "Close" : "Menu"}
        <NotificationBadge count={unreadCount} />
      </button>

      <nav className="hidden items-center gap-4 text-sm sm:flex">
        {LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="text-gray-300 hover:text-white"
          >
            {link.label}
            {link.href === "/notifications" && (
              <NotificationBadge count={unreadCount} />
            )}
          </Link>
        ))}
        <form action={signOut}>
          <button type="submit" className="text-gray-400 hover:text-white">
            Sign out
          </button>
        </form>
      </nav>

      {open && (
        <nav className="absolute right-0 top-full z-10 mt-2 flex w-48 flex-col gap-1 rounded border border-gray-800 bg-gray-900 p-3 text-sm shadow-lg sm:hidden">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="rounded px-2 py-2 text-gray-300 hover:bg-gray-800 hover:text-white"
            >
              {link.label}
              {link.href === "/notifications" && (
                <NotificationBadge count={unreadCount} />
              )}
            </Link>
          ))}
          <form action={signOut}>
            <button
              type="submit"
              className="w-full rounded px-2 py-2 text-left text-gray-400 hover:bg-gray-800 hover:text-white"
            >
              Sign out
            </button>
          </form>
        </nav>
      )}
    </div>
  );
}
