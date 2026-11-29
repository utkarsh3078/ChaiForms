"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, FileText, Inbox, LayoutTemplate, Settings } from "lucide-react";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "~/components/ui/sidebar";

const MAIN_ITEMS = [
  {
    title: "Forms",
    url: "/dashboard",
    icon: FileText,
    isActive: (path: string) => path === "/dashboard" || path.startsWith("/dashboard/forms"),
  },
  {
    title: "Responses",
    url: "/dashboard/responses",
    icon: Inbox,
    isActive: (path: string) => path.startsWith("/dashboard/responses"),
  },
];

// Placeholder pages: they exist and are linked, but are clearly marked as not built yet.
const SOON_ITEMS = [
  { title: "Analytics", url: "/dashboard/analytics", icon: BarChart3 },
  { title: "Templates", url: "/dashboard/templates", icon: LayoutTemplate },
  { title: "Settings", url: "/dashboard/settings", icon: Settings },
];

export function SidebarNav() {
  const pathname = usePathname() ?? "";
  const { setOpenMobile } = useSidebar();
  const closeOnMobile = () => setOpenMobile(false);

  return (
    <>
      <SidebarGroup>
        <SidebarGroupContent>
          <SidebarMenu>
            {MAIN_ITEMS.map((item) => (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton asChild isActive={item.isActive(pathname)} className="h-9">
                  <Link href={item.url} onClick={closeOnMobile}>
                    <item.icon />
                    <span>{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>

      <SidebarGroup>
        <SidebarGroupLabel>Not built yet</SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            {SOON_ITEMS.map((item) => (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  asChild
                  isActive={pathname.startsWith(item.url)}
                  className="h-9 text-sidebar-foreground/70"
                >
                  <Link href={item.url} onClick={closeOnMobile}>
                    <item.icon />
                    <span>{item.title}</span>
                  </Link>
                </SidebarMenuButton>
                <SidebarMenuBadge className="rounded-full border border-sidebar-border px-1.5 text-[11px] font-normal text-sidebar-foreground/60">
                  Soon
                </SidebarMenuBadge>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
    </>
  );
}

export default SidebarNav;
