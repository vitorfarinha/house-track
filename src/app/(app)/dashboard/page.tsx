import { createServerClient_ } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, Home, BoxIcon } from "lucide-react";
import Link from "next/link";

export default async function DashboardPage() {
  const supabase = await createServerClient_();

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) return null;

  // Fetch statistics
  const [itemsResult, roomsResult, locationsResult, floorsResult] =
    await Promise.all([
      supabase
        .from("items")
        .select("id", { count: "exact", head: true })
        .eq("user_id", session.user.id),
      supabase
        .from("rooms")
        .select("id", { count: "exact", head: true })
        .eq("user_id", session.user.id),
      supabase
        .from("locations")
        .select("id", { count: "exact", head: true })
        .eq("user_id", session.user.id),
      supabase
        .from("floors")
        .select("id", { count: "exact", head: true })
        .eq("user_id", session.user.id),
    ]);

  const itemCount = itemsResult.count || 0;
  const roomCount = roomsResult.count || 0;
  const locationCount = locationsResult.count || 0;
  const floorCount = floorsResult.count || 0;

  // Fetch floors with rooms
  const { data: floors } = await supabase
    .from("floors")
    .select(
      `
      id,
      name,
      level,
      rooms:rooms(id, name)
    `
    )
    .eq("user_id", session.user.id)
    .order("level");

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 mt-2">Welcome back!</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard title="Total Items" value={itemCount} icon={Package} />
        <StatCard title="Total Rooms" value={roomCount} icon={Home} />
        <StatCard title="Total Locations" value={locationCount} icon={BoxIcon} />
        <StatCard title="Total Floors" value={floorCount} icon={Home} />
      </div>

      {/* House Map */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900 mb-4">House Map</h2>
        <div className="space-y-6">
          {floors && floors.length > 0 ? (
            floors.map((floor) => (
              <div key={floor.id}>
                <h3 className="text-lg font-semibold text-slate-700 mb-3">
                  {floor.name} (Level {floor.level})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {floor.rooms && floor.rooms.length > 0 ? (
                    floor.rooms.map((room) => (
                      <Link key={room.id} href={`/rooms/${room.id}`}>
                        <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                          <CardHeader>
                            <CardTitle className="text-base text-indigo-600">
                              {room.name}
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <p className="text-sm text-slate-500">
                              Click to view items
                            </p>
                          </CardContent>
                        </Card>
                      </Link>
                    ))
                  ) : (
                    <Card>
                      <CardContent className="p-6">
                        <p className="text-sm text-slate-400">No rooms yet</p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </div>
            ))
          ) : (
            <Card>
              <CardContent className="p-6">
                <p className="text-slate-500">
                  No floors created yet. Get started by adding a floor!
                </p>
                <Link href="/floors">
                  <button className="mt-4 text-indigo-600 hover:underline font-medium">
                    Go to Floors & Rooms
                  </button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
}: {
  title: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-sm font-medium text-slate-600">
          {title}
        </CardTitle>
        <Icon className="h-4 w-4 text-indigo-600" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-slate-900">{value}</div>
      </CardContent>
    </Card>
  );
}
