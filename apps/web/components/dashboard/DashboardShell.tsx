"use client";

import React from "react";
import Link from "next/link";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "~/components/ui/sidebar";
import { AppSidebar } from "~/components/app-sidebar";

export const DashboardShell: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  return (
    <SidebarProvider style={{ "--sidebar-width": "15.5rem" } as React.CSSProperties}>
      <AppSidebar variant="inset" />
      <SidebarInset className="min-w-0">
        {/* Mobile bar: the sidebar is off-canvas below md, so this is the only way to open it. */}
        <div className="sticky top-0 z-20 flex items-center gap-2 border-b bg-background/90 px-4 py-3 backdrop-blur md:hidden">
          <SidebarTrigger className="-ml-1" />
          <Link href="/dashboard" className="font-display text-lg font-bold tracking-[-0.02em]">
            ChaiForms
          </Link>
        </div>
        <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
};

export default DashboardShell;
