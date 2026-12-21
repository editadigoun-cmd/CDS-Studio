-- Long-form rendering jobs and independently retryable scene segments.
CREATE TABLE IF NOT EXISTS render_jobs (
 id TEXT PRIMARY KEY,
 project_id TEXT NOT NULL,
 account_id TEXT,
 status TEXT NOT NULL DEFAULT 'queued' CHECK(status IN ('queued','preparing','rendering','assembling','completed','failed','cancelled')),
 progress REAL NOT NULL DEFAULT 0,
 segment_total INTEGER NOT NULL DEFAULT 0,
 segment_completed INTEGER NOT NULL DEFAULT 0,
 output_key TEXT,
 error_message TEXT,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(project_id) REFERENCES user_projects(id) ON DELETE CASCADE,
 FOREIGN KEY(account_id) REFERENCES accounts(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_render_jobs_project ON render_jobs(project_id,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_render_jobs_status ON render_jobs(status,updated_at);
CREATE TABLE IF NOT EXISTS render_segments (
 id TEXT PRIMARY KEY,
 render_id TEXT NOT NULL,
 scene_id TEXT NOT NULL,
 segment_index INTEGER NOT NULL,
 start_seconds REAL NOT NULL DEFAULT 0,
 duration_seconds REAL NOT NULL,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','running','completed','failed')),
 output_key TEXT,
 error_message TEXT,
 attempts INTEGER NOT NULL DEFAULT 0,
 updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 UNIQUE(render_id,scene_id,segment_index),
 FOREIGN KEY(render_id) REFERENCES render_jobs(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_render_segments_status ON render_segments(render_id,status,segment_index);
