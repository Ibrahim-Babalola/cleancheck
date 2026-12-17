CREATE TABLE IF NOT EXISTS rooms (
  id TEXT PRIMARY KEY,
  client_id TEXT NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS rooms_client ON rooms(client_id, created_at);
CREATE TABLE IF NOT EXISTS photos (
  id TEXT PRIMARY KEY,
  room_id TEXT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  data BLOB NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS photos_room ON photos(room_id);
ALTER TABLE clients ADD COLUMN photos_submitted_at INTEGER;
