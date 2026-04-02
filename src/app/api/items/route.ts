import { createServerClient_ } from "@/lib/supabase/server";
import { itemSchema } from "@/lib/validations";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const supabase = await createServerClient_();

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const searchParams = request.nextUrl.searchParams;
  const q = searchParams.get("q");

  let query = supabase
    .from("items")
    .select("*")
    .eq("user_id", session.user.id);

  if (q) {
    query = query.ilike("name", `%${q}%`);
  }

  const { data: items } = await query.order("created_at", { ascending: false });

  return NextResponse.json({ data: items });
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
    const validated = itemSchema.parse(body);

    const { data, error } = await supabase
      .from("items")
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
