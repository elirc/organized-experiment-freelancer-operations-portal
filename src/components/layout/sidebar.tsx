"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { navigationItems } from "@/components/layout/nav-config";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { apiClient } from "@/features/shared/api-client";
import { cn } from "@/lib/utils/cn";

type SidebarProps = {
  user: {
    email: string;
    name: string;
    role: string;
  };
};

export function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await apiClient.post("/api/auth/logout", {});
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className="flex h-full flex-col rounded-[1.75rem] border border-white/10 bg-slate-950/90 p-4 text-slate-100 shadow-xl">
      <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-4">
        <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Ops Portal</p>
        <p className="mt-3 text-xl font-semibold text-white">{user.name}</p>
        <p className="mt-1 text-sm text-slate-400">{user.email}</p>
        <Badge className="mt-3 border-teal-300/30 bg-teal-300/10 text-teal-100" tone="accent">
          {user.role.replace("_", " ")}
        </Badge>
      </div>

      <nav className="mt-6 flex-1 space-y-1">
        {navigationItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              className={cn(
                "flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium transition",
                isActive
                  ? "bg-teal-300/15 text-white"
                  : "text-slate-300 hover:bg-white/6 hover:text-white",
              )}
              href={item.href}
            >
              <Icon className="size-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <Button className="w-full justify-center" onClick={handleLogout} variant="secondary">
        Sign out
      </Button>
    </aside>
  );
}
