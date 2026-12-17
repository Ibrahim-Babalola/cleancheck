ALTER TABLE clients ADD COLUMN approved_at INTEGER;
ALTER TABLE clients ADD COLUMN change_state TEXT;
ALTER TABLE clients ADD COLUMN change_note TEXT;
ALTER TABLE clients ADD COLUMN damage_note TEXT;
CREATE TABLE job_photos (id TEXT PRIMARY KEY, room_id TEXT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE, stage TEXT NOT NULL, data BLOB NOT NULL, created_at INTEGER NOT NULL);
CREATE INDEX job_photos_room ON job_photos(room_id, stage);
