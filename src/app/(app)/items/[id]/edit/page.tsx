"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ItemForm } from "@/components/items/item-form";
import { Item } from "@/types";

interface EditItemPageProps {
  params: Promise<{ id: string }>;
}

export default function EditItemPage({ params }: EditItemPageProps) {
  const router = useRouter();
  const [item, setItem] = useState<Item | null>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const loadItem = async () => {
      const { id } = await params;
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) return;

      const { data } = await supabase
        .from("items")
        .select("*")
        .eq("id", id)
        .eq("user_id", session.user.id)
        .single();

      setItem(data);
      setLoading(false);
    };

    loadItem();
  }, []);

  if (loading) {
    return <div className="text-slate-500">Loading item...</div>;
  }

  if (!item) {
    return <div className="text-red-500">Item not found</div>;
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Edit Item</h1>
        <p className="text-slate-500 mt-2">Update your item details</p>
      </div>

      <Card>
        <CardContent className="p-6">
          <ItemForm
            initialData={item}
            isEdit={true}
            onSuccess={(id) => router.push(`/items/${id}`)}
          />
        </CardContent>
      </Card>
    </div>
  );
}
