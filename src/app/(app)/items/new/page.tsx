"use client";

import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ItemForm } from "@/components/items/item-form";

export default function NewItemPage() {
  const router = useRouter();

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Add New Item</h1>
        <p className="text-slate-500 mt-2">Create a new item in your inventory</p>
      </div>

      <Card>
        <CardContent className="p-6">
          <ItemForm onSuccess={(id) => router.push(`/items/${id}`)} />
        </CardContent>
      </Card>
    </div>
  );
}
