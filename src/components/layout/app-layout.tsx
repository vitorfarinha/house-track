"use client";

import { ReactNode } from "react";
import { Sidebar } from "@/components/layout/sidebar";

interface AppLayoutProps {
  children: ReactNode;
  userEmail: string;
  onLogout: () => void;
}

export function AppLayout({ children, userEmail, onLogout }: AppLayoutProps) {
  return (
    <div className="flex h-screen bg-white">
      <Sidebar userEmail={userEmail} onLogout={onLogout} />
      <main className="flex-1 lg:ml-64 overflow-auto">
        <div className="p-4 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
