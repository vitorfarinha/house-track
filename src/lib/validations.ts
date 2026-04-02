import { z } from "zod";

export const floorSchema = z.object({
  name: z.string().min(1, "Floor name is required"),
  level: z.number().int("Level must be a whole number"),
});

export const roomSchema = z.object({
  name: z.string().min(1, "Room name is required"),
  description: z.string().optional(),
  floor_id: z.string().uuid("Invalid floor"),
});

export const locationSchema = z.object({
  name: z.string().min(1, "Location name is required"),
  type: z.enum(["shelf", "box", "drawer"]),
  room_id: z.string().uuid("Invalid room"),
  parent_location_id: z.string().uuid().optional().nullable(),
});

export const itemSchema = z.object({
  name: z.string().min(1, "Item name is required"),
  quantity: z.number().int().positive("Quantity must be at least 1"),
  description: z.string().optional(),
  nfc_tag_id: z.string().optional(),
  room_id: z.string().uuid().optional().nullable(),
  location_id: z.string().uuid().optional().nullable(),
});

export type FloorInput = z.infer<typeof floorSchema>;
export type RoomInput = z.infer<typeof roomSchema>;
export type LocationInput = z.infer<typeof locationSchema>;
export type ItemInput = z.infer<typeof itemSchema>;
