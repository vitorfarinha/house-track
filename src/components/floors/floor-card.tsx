"use client";

import { useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AddRoomDialog } from "@/components/floors/add-room-dialog";
import { Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Room {
  id: string;
  name: string;
}

interface FloorCardProps {
  id: string;
  name: string;
  level: number;
  rooms: Room[];
  onDelete: () => void;
  onRoomAdded: () => void;
}

export function FloorCard({
  id,
  name,
  level,
  rooms,
  onDelete,
  onRoomAdded,
}: FloorCardProps) {
  const { toast } = useToast();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this floor?")) return;

    setIsDeleting(true);
    try {
      const response = await fetch(`/api/floors/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete floor");
      }

      toast({
        title: "Floor deleted",
        description: "The floor has been successfully removed",
      });
      onDelete();
    } catch (error) {
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to delete floor",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <div>
          <CardTitle>{name}</CardTitle>
          <p className="text-sm text-slate-500">Level {level}</p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleDelete}
          disabled={isDeleting}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <h4 className="text-sm font-semibold text-slate-700 mb-2">Rooms</h4>
          {rooms && rooms.length > 0 ? (
            <ul className="space-y-2">
              {rooms.map((room) => (
                <li key={room.id}>
                  <Link
                    href={`/rooms/${room.id}`}
                    className="text-sm text-indigo-600 hover:underline"
                  >
                    {room.name}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-400">No rooms yet</p>
          )}
        </div>
        <AddRoomDialog floorId={id} onSuccess={onRoomAdded} />
      </CardContent>
    </Card>
  );
}
