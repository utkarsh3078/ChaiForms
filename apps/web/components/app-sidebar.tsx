"use client";

import * as React from "react";
import { Brand } from "~/components/Brand";

import { NavUser } from "~/components/nav-user";
import SidebarNav from "~/components/dashboard/SidebarNav";
import { useUser } from "~/hooks/api/auth";
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader } from "~/components/ui/sidebar";

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { user } = useUser();

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader className="px-6 pt-8 pb-10">
        <Brand href="/dashboard" className="text-[24px]" />
      </SidebarHeader>
      <SidebarContent>
        <SidebarNav />
      </SidebarContent>
      <SidebarFooter className="border-t p-3">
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
