import { ReactNode } from "react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";

type StatCardProps = {
  detail: string;
  icon: ReactNode;
  label: string;
  tone?: "light" | "dark";
  value: string;
};

export function StatCard({ detail, icon, label, tone = "light", value }: StatCardProps) {
  return (
    <Card
      className={cn(
        "p-5",
        tone === "dark" ? "border-slate-800 bg-slate-950 text-white" : "bg-white",
      )}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className={cn("text-sm", tone === "dark" ? "text-slate-400" : "text-slate-500")}>
            {label}
          </p>
          <p className="mt-2 text-3xl font-semibold">{value}</p>
        </div>
        <div
          className={cn(
            "flex size-12 items-center justify-center rounded-2xl",
            tone === "dark" ? "bg-white/8 text-teal-200" : "bg-teal-50 text-teal-800",
          )}
        >
          {icon}
        </div>
      </div>
      <p className={cn("mt-4 text-sm leading-6", tone === "dark" ? "text-slate-300" : "text-slate-600")}>
        {detail}
      </p>
    </Card>
  );
}
