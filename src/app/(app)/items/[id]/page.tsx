import { createServerClient_ } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { QRCodeDisplay } from "@/components/items/qr-code-display";
import Link from "next/link";
import { ChevronRight, Edit, Trash2 } from "lucide-react";
import Image from "next/image";

interface ItemPageProps {
  params: Promise<{ id: string }>;
}

export default async function ItemDetailPage({ params }: ItemPageProps) {
  const { id } = await params;
  const supabase = await createServerClient_();

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    notFound();
  }

  const { data: item } = await supabase
    .from("items")
    .select("*, rooms(*), locations(*)")
    .eq("id", id)
    .eq("user_id", session.user.id)
    .single();

  if (!item) {
    notFound();
  }

  return (
    <div className="space-y-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-slate-600">
        <Link href="/items" className="hover:text-indigo-600">
          Items
        </Link>
        <ChevronRight className="h-4 w-4" />
        <span className="text-slate-900 font-semibold">{item.name}</span>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Image & QR */}
        <div className="lg:col-span-1 space-y-4">
          {item.image_url && (
            <div className="relative w-full h-64 bg-slate-100 rounded-lg overflow-hidden">
              <Image
                src={item.image_url}
                alt={item.name}
                fill
                className="object-cover"
              />
            </div>
          )}
          <QRCodeDisplay itemId={item.id} />
        </div>

        {/* Details */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <h1 className="text-4xl font-bold text-slate-900">{item.name}</h1>
            <div className="mt-4 flex items-center gap-4">
              <Badge variant="default" className="text-lg px-4 py-2">
                Qty: {item.quantity}
              </Badge>
            </div>
          </div>

          {/* Description */}
          {item.description && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Description</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-700">{item.description}</p>
              </CardContent>
            </Card>
          )}

          {/* Location Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Location</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {item.rooms && (
                <div>
                  <p className="text-sm font-medium text-slate-600">Room</p>
                  <Link href={`/rooms/${item.rooms.id}`}>
                    <p className="text-indigo-600 hover:underline">
                      {item.rooms.name}
                    </p>
                  </Link>
                </div>
              )}
              {item.locations && (
                <div>
                  <p className="text-sm font-medium text-slate-600">
                    Location ({item.locations.type})
                  </p>
                  <p className="text-slate-900">{item.locations.name}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* NFC Info */}
          {item.nfc_tag_id && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">NFC Tag ID</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-900 font-mono text-sm">
                  {item.nfc_tag_id}
                </p>
              </CardContent>
            </Card>
          )}

          {/* Actions */}
          <div className="flex gap-2">
            <Link href={`/items/${item.id}/edit`}>
              <Button className="gap-2">
                <Edit className="h-4 w-4" />
                Edit
              </Button>
            </Link>
            <DeleteItemButton itemId={item.id} />
          </div>
        </div>
      </div>
    </div>
  );
}

function DeleteItemButton({ itemId }: { itemId: string }) {
  return (
    <form
      action={async () => {
        "use server";
        const supabase = await createServerClient_();
        await supabase.from("items").delete().eq("id", itemId);
      }}
      className="inline"
    >
      <Button type="submit" variant="destructive" className="gap-2">
        <Trash2 className="h-4 w-4" />
        Delete
      </Button>
    </form>
  );
}
