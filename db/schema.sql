CREATE TABLE IF NOT EXISTS polls (
  id         SERIAL PRIMARY KEY,
  question   TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS options (
  id      SERIAL PRIMARY KEY,
  poll_id INT REFERENCES polls(id) ON DELETE CASCADE,
  text    TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS votes (
  id         SERIAL PRIMARY KEY,
  option_id  INT REFERENCES options(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_votes_option ON votes(option_id);
CREATE INDEX IF NOT EXISTS idx_options_poll ON options(poll_id);
