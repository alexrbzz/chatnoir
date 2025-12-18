"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function Navigation() {
  const pathname = usePathname();

  const links = [
    { href: "/", label: "Matchs" },
    { href: "/checkin", label: "Check-in" },
    { href: "/chat-noir", label: "🐱 Chat Noir" },
  ];

  return (
    <nav className="border-b mb-8">
      <div className="container mx-auto px-4 py-4">
        <div className="flex gap-6">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary",
                pathname === link.href
                  ? "text-foreground border-b-2 border-primary pb-1"
                  : "text-muted-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}

