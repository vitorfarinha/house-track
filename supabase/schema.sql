-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create floors table
CREATE TABLE IF NOT EXISTS floors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  level INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE floors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users manage own floors" ON floors
  FOR ALL
  USING (auth.uid() = user_id);

CREATE INDEX idx_floors_user_id ON floors(user_id);
CREATE INDEX idx_floors_level ON floors(level);

-- Create rooms table
CREATE TABLE IF NOT EXISTS rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  floor_id UUID NOT NULL REFERENCES floors(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users manage own rooms" ON rooms
  FOR ALL
  USING (auth.uid() = user_id);

CREATE INDEX idx_rooms_user_id ON rooms(user_id);
CREATE INDEX idx_rooms_floor_id ON rooms(floor_id);

-- Create locations table (shelf, box, drawer)
CREATE TABLE IF NOT EXISTS locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  parent_location_id UUID REFERENCES locations(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('shelf', 'box', 'drawer')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE locations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users manage own locations" ON locations
  FOR ALL
  USING (auth.uid() = user_id);

CREATE INDEX idx_locations_user_id ON locations(user_id);
CREATE INDEX idx_locations_room_id ON locations(room_id);
CREATE INDEX idx_locations_parent_id ON locations(parent_location_id);

-- Create items table
CREATE TABLE IF NOT EXISTS items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  room_id UUID REFERENCES rooms(id) ON DELETE SET NULL,
  location_id UUID REFERENCES locations(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  description TEXT,
  image_url TEXT,
  qr_code_url TEXT,
  nfc_tag_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users manage own items" ON items
  FOR ALL
  USING (auth.uid() = user_id);

CREATE INDEX idx_items_user_id ON items(user_id);
CREATE INDEX idx_items_room_id ON items(room_id);
CREATE INDEX idx_items_location_id ON items(location_id);
CREATE INDEX idx_items_name ON items USING gin(to_tsvector('english', name));

-- Create storage bucket for images
-- Note: This should be done via the Supabase dashboard, not SQL

-- Update floor updated_at on trigger
CREATE OR REPLACE FUNCTION update_floor_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_floor_updated_at_trigger
BEFORE UPDATE ON floors
FOR EACH ROW
EXECUTE FUNCTION update_floor_updated_at();

-- Update room updated_at on trigger
CREATE OR REPLACE FUNCTION update_room_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_room_updated_at_trigger
BEFORE UPDATE ON rooms
FOR EACH ROW
EXECUTE FUNCTION update_room_updated_at();

-- Update location updated_at on trigger
CREATE OR REPLACE FUNCTION update_location_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_location_updated_at_trigger
BEFORE UPDATE ON locations
FOR EACH ROW
EXECUTE FUNCTION update_location_updated_at();

-- Update item updated_at on trigger
CREATE OR REPLACE FUNCTION update_item_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_item_updated_at_trigger
BEFORE UPDATE ON items
FOR EACH ROW
EXECUTE FUNCTION update_item_updated_at();
