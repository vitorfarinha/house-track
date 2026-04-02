import { createServerClient_ } from "@/lib/supabase/server";
import { roomSchema } from "@/lib/validations";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const supabase = await createServerClient_();

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: rooms } = await supabase
    .from("rooms")
    .select("*")
    .eq("user_id", session.user.id);

  return NextResponse.json({ data: rooms });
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
    const validated = roomSchema.parse(body);

    const { data, error } = await supabase
      .from("rooms")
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
