"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { itemSchema, type ItemInput } from "@/lib/validations";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Room, Location } from "@/types";
import { Dropzone } from "@/components/items/dropzone";

interface ItemFormProps {
  onSuccess: (itemId: string) => void;
  initialData?: any;
  isEdit?: boolean;
}

export function ItemForm({
  onSuccess,
  initialData,
  isEdit = false,
}: ItemFormProps) {
  const { toast } = useToast();
  const supabase = createClient();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<string>("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ItemInput>({
    resolver: zodResolver(itemSchema),
    defaultValues: initialData || {
      quantity: 1,
    },
  });

  const roomId = watch("room_id");

  // Load rooms
  useEffect(() => {
    const loadRooms = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) return;

      const { data } = await supabase
        .from("rooms")
        .select("*")
        .eq("user_id", session.user.id);

      setRooms(data || []);
    };

    loadRooms();
  }, []);

  // Load locations when room changes
  useEffect(() => {
    const loadLocations = async () => {
      if (!roomId) {
        setLocations([]);
        return;
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) return;

      const { data } = await supabase
        .from("locations")
        .select("*")
        .eq("room_id", roomId)
        .eq("user_id", session.user.id);

      setLocations(data || []);
    };

    loadLocations();
  }, [roomId]);

  const onSubmit = async (data: ItemInput) => {
    try {
      let imageUrl = initialData?.image_url;

      if (imageFile) {
        setUploading(true);
        const fileName = `${Date.now()}-${imageFile.name}`;
        const { error: uploadError } = await supabase.storage
          .from("item-images")
          .upload(fileName, imageFile);

        if (uploadError) throw uploadError;

        const {
          data: { publicUrl },
        } = supabase.storage.from("item-images").getPublicUrl(fileName);
        imageUrl = publicUrl;
      }

      const submitData = { ...data, image_url: imageUrl };
      const url = isEdit
        ? `/api/items/${initialData.id}`
        : "/api/items";
      const method = isEdit ? "PATCH" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submitData),
      });

      if (!response.ok) {
        throw new Error(`Failed to ${isEdit ? "update" : "create"} item`);
      }

      const result = await response.json();

      toast({
        title: "Success",
        description: `Item ${isEdit ? "updated" : "created"} successfully`,
      });

      onSuccess(result.data?.id || initialData?.id);
    } catch (error) {
      toast({
        title: "Error",
        description:
          error instanceof Error
            ? error.message
            : `Failed to ${isEdit ? "update" : "create"} item`,
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="name">Item Name</Label>
        <Input
          id="name"
          placeholder="e.g., Winter Jackets"
          {...register("name")}
        />
        {errors.name && (
          <p className="text-sm text-red-600">{errors.name.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="quantity">Quantity</Label>
        <Input
          id="quantity"
          type="number"
          min="1"
          {...register("quantity")}
        />
        {errors.quantity && (
          <p className="text-sm text-red-600">{errors.quantity.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          placeholder="Add details about this item..."
          {...register("description")}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="room">Room</Label>
        <Select
          value={roomId ?? undefined}
          onValueChange={(value) => {
            setValue("room_id", value || null);
            setSelectedRoomId(value);
          }}
        >
          <SelectTrigger id="room">
            <SelectValue placeholder="Select a room" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">None</SelectItem>
            {rooms.map((room) => (
              <SelectItem key={room.id} value={room.id}>
                {room.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {roomId && locations.length > 0 && (
        <div className="space-y-2">
          <Label htmlFor="location">Location (optional)</Label>
          <Select
            onValueChange={(value) =>
              setValue("location_id", value || null)
            }
          >
            <SelectTrigger id="location">
              <SelectValue placeholder="Select a location" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">None</SelectItem>
              {locations.map((loc) => (
                <SelectItem key={loc.id} value={loc.id}>
                  {loc.name} ({loc.type})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="nfc">NFC Tag ID (optional)</Label>
        <Input
          id="nfc"
          placeholder="NFC tag identifier"
          {...register("nfc_tag_id")}
        />
      </div>

      <div className="space-y-2">
        <Label>Image Upload (optional)</Label>
        <Dropzone
          onFilesAccepted={(files) => {
            if (files.length > 0) {
              setImageFile(files[0]);
            }
          }}
        />
        {imageFile && (
          <p className="text-sm text-slate-600">
            Selected: {imageFile.name}
          </p>
        )}
      </div>

      <Button
        type="submit"
        disabled={isSubmitting || uploading}
        className="w-full"
      >
        {isSubmitting || uploading
          ? isEdit
            ? "Updating..."
            : "Creating..."
          : isEdit
            ? "Update Item"
            : "Create Item"}
      </Button>
    </form>
  );
}
