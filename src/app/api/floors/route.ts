import { createServerClient_ } from "@/lib/supabase/server";
import { floorSchema } from "@/lib/validations";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const supabase = await createServerClient_();

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: floors } = await supabase
    .from("floors")
    .select("*")
    .eq("user_id", session.user.id)
    .order("level");

  return NextResponse.json({ data: floors });
}

export async function POST(request: NextRequest) {
  const supabase = await createServerClient_();

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const validated = floorSchema.parse(body);

    const { data, error } = await supabase
      .from("floors")
      .insert([{ ...validated, user_id: session.user.id }])
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ data });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Invalid request" },
      { status: 400 }
    );
  }
}
