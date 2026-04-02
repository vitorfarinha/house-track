"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { AddFloorDialog } from "@/components/floors/add-floor-dialog";
import { FloorCard } from "@/components/floors/floor-card";
import { Floor, Room } from "@/types";

interface FloorWithRooms extends Floor {
  rooms: Room[];
}

export default function FloorsPage() {
  const [floors, setFloors] = useState<FloorWithRooms[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const loadFloors = async () => {
    setLoading(true);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) return;

      const { data } = await supabase
        .from("floors")
        .select("*, rooms(*)")
        .eq("user_id", session.user.id)
        .order("level");

      setFloors(data || []);
    } catch (error) {
      console.error("Error loading floors:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFloors();
  }, []);

  if (loading) {
    return <div className="text-slate-500">Loading floors...</div>;
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Floors & Rooms</h1>
          <p className="text-slate-500 mt-2">Manage your home structure</p>
        </div>
        <AddFloorDialog onSuccess={loadFloors} />
      </div>

      {floors.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {floors.map((floor) => (
            <FloorCard
              key={floor.id}
              id={floor.id}
              name={floor.name}
              level={floor.level}
              rooms={floor.rooms}
              onDelete={loadFloors}
              onRoomAdded={loadFloors}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-slate-500 mb-4">No floors yet. Create one to get started!</p>
          <AddFloorDialog onSuccess={loadFloors} />
        </div>
      )}
    </div>
  );
}
