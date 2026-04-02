"use client";

import { useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Location, Item } from "@/types";

interface LocationCardProps {
  location: Location & { items?: Item[] };
  onDelete: () => void;
}

export function LocationCard({ location, onDelete }: LocationCardProps) {
  const { toast } = useToast();
  const [isExpanded, setIsExpanded] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this location?")) return;

    setIsDeleting(true);
    try {
      const response = await fetch(`/api/locations/${location.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete location");
      }

      toast({
        title: "Location deleted",
        description: "The location has been successfully removed",
      });
      onDelete();
    } catch (error) {
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to delete location",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const items = location.items || [];

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1 hover:bg-slate-100 rounded"
            >
              {isExpanded ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </button>
            <div>
              <CardTitle className="text-base">{location.name}</CardTitle>
              <Badge variant="secondary" className="text-xs mt-1">
                {location.type}
              </Badge>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDelete}
            disabled={isDeleting}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>

      {isExpanded && (
        <CardContent className="space-y-3">
          {items.length > 0 ? (
            <div className="space-y-2">
              {items.map((item) => (
                <Link
                  key={item.id}
                  href={`/items/${item.id}`}
                  className="flex items-center justify-between p-2 rounded hover:bg-slate-50 transition-colors"
                >
                  <span className="text-sm font-medium text-slate-900">
                    {item.name}
                  </span>
                  <Badge variant="outline">{item.quantity}</Badge>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400">No items in this location</p>
          )}
        </CardContent>
      )}
    </Card>
  );
}
