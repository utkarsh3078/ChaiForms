"use client";

import * as React from "react";
import Link from "next/link";

import { NavUser } from "~/components/nav-user";
import SidebarNav from "~/components/dashboard/SidebarNav";
import { useUser } from "~/hooks/api/auth";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "~/components/ui/sidebar";

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { user } = useUser();

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader className="px-4 pt-5 pb-3">
        <Link
          href="/dashboard"
          className="w-fit rounded-md font-display text-xl font-bold tracking-[-0.02em] text-sidebar-foreground outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
        >
          ChaiForms
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarNav />
      </SidebarContent>
      <SidebarFooter className="p-3">
        <NavUser
          user={{
            name: user?.fullName ?? "",
            email: user?.email ?? "",
            avatar: user?.profileImageUrl ?? "",
          }}
        />
      </SidebarFooter>
    </Sidebar>
  );
}
