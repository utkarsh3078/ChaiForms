"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, FileText, Inbox, LayoutTemplate, Settings } from "lucide-react";
import { useSidebar } from "~/components/ui/sidebar";
import { cn } from "~/lib/utils";

const items = [
  { title: "Forms", url: "/dashboard", icon: FileText },
  { title: "Responses", url: "/dashboard/responses", icon: Inbox },
  { title: "Analytics", url: "/dashboard/analytics", icon: BarChart3 },
  { title: "Templates", url: "/dashboard/templates", icon: LayoutTemplate },
  { title: "Settings", url: "/dashboard/settings", icon: Settings },
];

export default function SidebarNav() {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  const selected = Math.max(
    0,
    items.findIndex((item) => item.url === pathname),
  );

  return (
    <nav aria-label="Workspace" className="mx-4">
      <p className="mb-3 px-3 text-[11px] font-semibold tracking-[.12em] text-muted-foreground uppercase">
        Workspace
      </p>
      <div className="relative isolate grid gap-2 pb-2">
        <span
          aria-hidden
          className="absolute inset-x-0 top-0 -z-10 h-11 rounded-xl border-[1.5px] border-ink bg-sun shadow-press transition-transform duration-200 ease-out"
          style={{ transform: `translateY(${selected * 3.25}rem)` }}
        />
        {items.map(({ title, url, icon: Icon }, i) => (
          <Link
            key={url}
            href={url}
            onClick={() => setOpenMobile(false)}
            aria-current={i === selected ? "page" : undefined}
            className={cn(
              "flex h-11 items-center gap-3 rounded-xl px-3.5 text-[15px] transition-colors",
              i === selected
                ? "font-semibold"
                : "font-medium text-foreground/75 hover:bg-muted hover:text-foreground",
            )}
          >
            <Icon className="size-[18px]" />
            {title}
          </Link>
        ))}
      </div>
    </nav>
  );
}
