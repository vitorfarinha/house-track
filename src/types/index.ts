export type Floor = {
  id: string;
  name: string;
  level: number;
  user_id: string;
  created_at: string;
  updated_at?: string;
};

export type Room = {
  id: string;
  name: string;
  description?: string | null;
  floor_id: string;
  user_id: string;
  created_at: string;
  updated_at?: string;
};

export type LocationType = "shelf" | "box" | "drawer";

export type Location = {
  id: string;
  name: string;
  type: LocationType;
  room_id: string;
  parent_location_id?: string | null;
  user_id: string;
  created_at: string;
  updated_at?: string;
};

export type Item = {
  id: string;
  name: string;
  quantity: number;
  description?: string | null;
  image_url?: string | null;
  qr_code_url?: string | null;
  nfc_tag_id?: string | null;
  room_id?: string | null;
  location_id?: string | null;
  user_id: string;
  created_at: string;
  updated_at: string;
};

export type ItemWithLocation = Item & {
  room?: Room;
  location?: Location & {
    room?: Room;
    parent?: Location;
  };
};
