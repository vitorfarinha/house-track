"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ItemCard } from "@/components/items/item-card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Item, Room, Location } from "@/types";

export default function ItemsPage() {
  const [items, setItems] = useState<(Item & { room?: Room; location?: Location })[]>([]);
  const [loading, setLoading] = useState(true);
  const searchParams = useSearchParams();
  const supabase = createClient();
  const roomFilter = searchParams.get("room");

  useEffect(() => {
    const loadItems = async () => {
      setLoading(true);
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!session) return;

        let query = supabase
          .from("items")
          .select("*, rooms(*), locations(*)")
          .eq("user_id", session.user.id);

        if (roomFilter) {
          query = query.eq("room_id", roomFilter);
        }

        const { data } = await query.order("created_at", { ascending: false });
        setItems(data || []);
      } catch (error) {
        console.error("Error loading items:", error);
      } finally {
        setLoading(false);
      }
    };

    loadItems();
  }, [roomFilter]);

  if (loading) {
    return <div className="text-slate-500">Loading items...</div>;
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Items</h1>
          <p className="text-slate-500 mt-2">Manage your inventory</p>
        </div>
        <Link href="/items/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Add Item
          </Button>
        </Link>
      </div>

      {items.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-slate-500 mb-4">No items yet. Create one to get started!</p>
          <Link href="/items/new">
            <Button>Add First Item</Button>
          </Link>
        </div>
      )}
    </div>
  );
}
