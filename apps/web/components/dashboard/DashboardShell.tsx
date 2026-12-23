"use client";

import React from "react";
import { Brand } from "~/components/Brand";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "~/components/ui/sidebar";
import { AppSidebar } from "~/components/app-sidebar";

export const DashboardShell: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  return (
    <SidebarProvider style={{ "--sidebar-width": "14.5rem" } as React.CSSProperties}>
      <AppSidebar />
      <SidebarInset className="min-w-0">
        {/* Mobile bar: the sidebar is off-canvas below md, so this is the only way to open it. */}
        <div className="sticky top-0 z-20 flex items-center gap-2 border-b bg-background/90 px-4 py-3 backdrop-blur md:hidden">
          <SidebarTrigger className="-ml-1" />
          <Brand href="/dashboard" className="text-xl" />
        </div>
        <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-12">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
};

export default DashboardShell;
