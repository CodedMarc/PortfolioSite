CREATE TABLE portfolio_votes (
  poll_id text NOT NULL,
  visitor uuid NOT NULL,
  choice smallint NOT NULL CHECK (choice IN (0, 1)),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (poll_id, visitor)
);
CREATE TABLE portfolio_guestbook (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  visitor uuid NOT NULL,
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 40),
  message text NOT NULL CHECK (char_length(message) BETWEEN 1 AND 280),
  created_at timestamptz NOT NULL DEFAULT now(),
  rate_bucket bigint NOT NULL,
  UNIQUE (visitor, rate_bucket)
);
