import { createServerClient_ } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { AppLayout } from "@/components/layout/app-layout";
import { ReactNode } from "react";

export default async function AppLayoutPage({
  children,
}: {
  children: ReactNode;
}) {
  const supabase = await createServerClient_();

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    redirect("/login");
  }

  const handleLogout = async () => {
    "use server";
    const supabase = await createServerClient_();
    await supabase.auth.signOut();
    redirect("/login");
  };

  return (
    <AppLayout userEmail={session.user.email || ""} onLogout={handleLogout}>
      {children}
    </AppLayout>
  );
}
