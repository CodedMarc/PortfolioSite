-- The tables and visitor identifiers are private; only the server-side RPCs
-- can access them. An independent backend token is required on each query.
CREATE SCHEMA IF NOT EXISTS portfolio_private;
REVOKE ALL ON SCHEMA portfolio_private FROM PUBLIC, anon, authenticated;

CREATE TABLE IF NOT EXISTS portfolio_private.votes (
  poll_id text NOT NULL,
  visitor uuid NOT NULL,
  choice smallint NOT NULL CHECK (choice IN (0, 1)),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (poll_id, visitor)
);
CREATE TABLE IF NOT EXISTS portfolio_private.guestbook (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  visitor uuid NOT NULL,
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 40),
  message text NOT NULL CHECK (char_length(message) BETWEEN 1 AND 280),
  created_at timestamptz NOT NULL DEFAULT now(),
  rate_bucket bigint NOT NULL,
  UNIQUE (visitor, rate_bucket)
);
CREATE TABLE IF NOT EXISTS portfolio_private.backend_credentials (
  singleton boolean PRIMARY KEY DEFAULT TRUE CHECK (singleton),
  token_hash bytea NOT NULL CHECK (octet_length(token_hash) = 32)
);
REVOKE ALL ON ALL TABLES IN SCHEMA portfolio_private FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION portfolio_private.authorize(p_token text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF p_token IS NULL OR NOT EXISTS (
    SELECT 1 FROM portfolio_private.backend_credentials
    WHERE singleton AND token_hash = pg_catalog.sha256(pg_catalog.convert_to(p_token, 'UTF8'))
  ) THEN
    RAISE EXCEPTION 'Unauthorized backend' USING ERRCODE = '42501';
  END IF;
END;
$$;
REVOKE ALL ON FUNCTION portfolio_private.authorize(text) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.portfolio_poll(p_token text, p_id text, p_visitor uuid, p_choice integer DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE selected integer; a integer; b integer;
BEGIN
  PERFORM portfolio_private.authorize(p_token);
  IF p_id IS NULL OR p_id NOT IN ('coding-superpower-v1','game-world-v1','time-v1','creative-v1','pigeon-v1','boss-v1')
    OR p_visitor IS NULL OR (p_choice IS NOT NULL AND p_choice NOT IN (0,1)) THEN
    RAISE EXCEPTION 'Invalid poll or choice' USING ERRCODE = '22023';
  END IF;
  IF p_choice IS NOT NULL THEN
    INSERT INTO portfolio_private.votes(poll_id,visitor,choice)
      VALUES(p_id,p_visitor,p_choice) ON CONFLICT DO NOTHING;
  END IF;
  SELECT count(*) FILTER(WHERE choice=0)::int, count(*) FILTER(WHERE choice=1)::int,
         max(choice) FILTER(WHERE visitor=p_visitor)::int
    INTO a,b,selected FROM portfolio_private.votes WHERE poll_id=p_id;
  RETURN jsonb_build_object('choice',selected,'counts',CASE WHEN selected IS NULL THEN NULL ELSE jsonb_build_array(a,b) END);
END;
$$;

CREATE OR REPLACE FUNCTION public.portfolio_guestbook(p_token text, p_visitor uuid, p_name text DEFAULT NULL, p_message text DEFAULT NULL, p_before text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE inserted_id bigint; entries jsonb;
BEGIN
  PERFORM portfolio_private.authorize(p_token);
  IF p_visitor IS NULL THEN RAISE EXCEPTION 'Invalid visitor' USING ERRCODE='22023'; END IF;
  IF p_name IS NOT NULL OR p_message IS NOT NULL THEN
    IF p_name IS NULL OR p_message IS NULL OR char_length(btrim(p_name)) NOT BETWEEN 1 AND 40
      OR char_length(btrim(p_message)) NOT BETWEEN 1 AND 280 OR (p_name || ' ' || p_message) ~* 'https?://|www\.' THEN
      RETURN jsonb_build_object('error','Use a nickname and a short message without links.','status',400);
    END IF;
    INSERT INTO portfolio_private.guestbook(visitor,name,message,rate_bucket)
      VALUES(p_visitor,btrim(p_name),btrim(p_message),floor(extract(epoch FROM now())/300)::bigint)
      ON CONFLICT DO NOTHING RETURNING id INTO inserted_id;
    IF inserted_id IS NULL THEN
      RETURN jsonb_build_object('error','Give the notebook a few minutes before writing again.','status',429);
    END IF;
  END IF;
  IF p_before IS NOT NULL AND p_before !~ '^[0-9]{1,18}$' THEN
    RAISE EXCEPTION 'Invalid cursor' USING ERRCODE='22023';
  END IF;
  SELECT coalesce(jsonb_agg(to_jsonb(page)-'sort_id' ORDER BY page.sort_id DESC),'[]'::jsonb) INTO entries
    FROM (SELECT id::text AS id, id AS sort_id, name, message, created_at
          FROM portfolio_private.guestbook
          WHERE p_before IS NULL OR id < p_before::bigint
          ORDER BY id DESC LIMIT 20) AS page;
  RETURN jsonb_build_object('entries',entries);
END;
$$;
REVOKE ALL ON FUNCTION public.portfolio_poll(text,text,uuid,integer) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.portfolio_guestbook(text,uuid,text,text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.portfolio_poll(text,text,uuid,integer) TO anon;
GRANT EXECUTE ON FUNCTION public.portfolio_guestbook(text,uuid,text,text,text) TO anon;
