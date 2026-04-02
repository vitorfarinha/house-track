import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Item, Location, Room } from "@/types";
import Image from "next/image";

interface ItemCardProps {
  item: Item & {
    room?: Room;
    location?: Location;
  };
}

export function ItemCard({ item }: ItemCardProps) {
  return (
    <Link href={`/items/${item.id}`}>
      <Card className="hover:shadow-lg transition-shadow h-full cursor-pointer">
        {item.image_url && (
          <div className="relative h-40 w-full bg-slate-100">
            <Image
              src={item.image_url}
              alt={item.name}
              fill
              className="object-cover"
            />
          </div>
        )}
        <CardHeader>
          <CardTitle className="text-base line-clamp-2">
            {item.name}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-600">Quantity:</span>
            <Badge>{item.quantity}</Badge>
          </div>
          {(item.location || item.room) && (
            <div className="text-xs text-slate-500 space-y-1">
              {item.room && <p>Room: {item.room.name}</p>}
              {item.location && <p>Location: {item.location.name}</p>}
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
