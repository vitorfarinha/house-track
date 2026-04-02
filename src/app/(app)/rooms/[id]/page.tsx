import { createServerClient_ } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { AddLocationDialog } from "@/components/rooms/add-location-dialog";
import { LocationCard } from "@/components/rooms/location-card";
import { ChevronRight } from "lucide-react";

interface RoomPageProps {
  params: Promise<{ id: string }>;
}

export default async function RoomPage({ params }: RoomPageProps) {
  const { id } = await params;
  const supabase = await createServerClient_();

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    notFound();
  }

  // Fetch room with related data
  const { data: room } = await supabase
    .from("rooms")
    .select("*, floors(*)")
    .eq("id", id)
    .eq("user_id", session.user.id)
    .single();

  if (!room) {
    notFound();
  }

  // Fetch locations in this room
  const { data: locations } = await supabase
    .from("locations")
    .select("*")
    .eq("room_id", id)
    .eq("user_id", session.user.id);

  // Fetch items in locations
  const locationIds = locations?.map((l) => l.id) || [];
  let itemsInLocations: any[] = [];
  if (locationIds.length > 0) {
    const { data } = await supabase
      .from("items")
      .select("*")
      .in("location_id", locationIds)
      .eq("user_id", session.user.id);
    itemsInLocations = data || [];
  }

  // Fetch items directly in room
  const { data: directItems } = await supabase
    .from("items")
    .select("*")
    .eq("room_id", id)
    .is("location_id", null)
    .eq("user_id", session.user.id);

  // Group items by location
  const locationsWithItems = (locations || []).map((loc) => ({
    ...loc,
    items: itemsInLocations.filter((item) => item.location_id === loc.id),
  }));

  return (
    <div className="space-y-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-slate-600">
        <Link href="/dashboard" className="hover:text-indigo-600">
          Dashboard
        </Link>
        <ChevronRight className="h-4 w-4" />
        <Link href="/floors" className="hover:text-indigo-600">
          Floors
        </Link>
        <ChevronRight className="h-4 w-4" />
        <span>{room.floors?.name}</span>
        <ChevronRight className="h-4 w-4" />
        <span className="text-slate-900 font-semibold">{room.name}</span>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">{room.name}</h1>
          {room.description && (
            <p className="text-slate-500 mt-2">{room.description}</p>
          )}
        </div>
      </div>

      {/* Locations Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900">Locations</h2>
          <AddLocationDialog
            roomId={id}
            locations={locations || []}
            onSuccess={() => {
              // Refresh would happen via client-side callback
            }}
          />
        </div>

        {locationsWithItems.length > 0 ? (
          <div className="space-y-3">
            {locationsWithItems.map((location) => (
              <LocationCard
                key={location.id}
                location={location}
                onDelete={() => {
                  // Handle deletion
                }}
              />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-6">
              <p className="text-slate-500">
                No locations yet. Add one to organize your items.
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Direct Items Section */}
      {directItems && directItems.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-slate-900">Items in Room</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {directItems.map((item) => (
              <Link
                key={item.id}
                href={`/items/${item.id}`}
                className="block"
              >
                <Card className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <CardTitle className="text-base text-indigo-600">
                      {item.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-slate-500">
                      Quantity: {item.quantity}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Add Item Button */}
      <div>
        <Link href={`/items?room=${id}`}>
          <Button>Add Item to Room</Button>
        </Link>
      </div>
    </div>
  );
}
