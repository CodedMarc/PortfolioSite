CREATE OR REPLACE FUNCTION public.portfolio_poll(p_token text, p_id text, p_visitor uuid, p_choice integer DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE selected integer; a integer; b integer;
BEGIN

  IF p_id IS NULL OR NOT (p_id IN ('million-v2','pigeon-v2','time-v2','immortal-v2','party-v2','snail-v2') OR EXISTS(SELECT 1 FROM portfolio_private.content c, jsonb_array_elements(c.document->'polls') p WHERE p->>'id'=p_id))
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

CREATE OR REPLACE FUNCTION public.portfolio_content(p_token text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN

 RETURN (SELECT document FROM portfolio_private.content WHERE singleton);
END; $$;
CREATE OR REPLACE FUNCTION public.portfolio_admin(p_token text,p_action text,p_document jsonb DEFAULT NULL,p_id text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE doc jsonb; notes jsonb; totals jsonb;
BEGIN
 IF auth.uid() IS NULL OR NOT EXISTS (SELECT 1 FROM auth.users WHERE id=auth.uid() AND lower(email)='doramm4408@gmail.com' AND email_confirmed_at IS NOT NULL) THEN RAISE EXCEPTION 'Unauthorized administrator' USING ERRCODE='42501'; END IF;
 IF p_action='save' THEN
  INSERT INTO portfolio_private.content(singleton,document) VALUES(true,p_document) ON CONFLICT(singleton) DO UPDATE SET document=excluded.document;
 ELSIF p_action='delete_note' THEN
  DELETE FROM portfolio_private.guestbook WHERE id=p_id::bigint;
 ELSIF p_action<>'read' THEN RAISE EXCEPTION 'Invalid action'; END IF;
 SELECT document INTO doc FROM portfolio_private.content WHERE singleton;
 SELECT coalesce(jsonb_agg(to_jsonb(n) ORDER BY n.id DESC),'[]'::jsonb) INTO notes FROM (SELECT id::text,name,message,created_at FROM portfolio_private.guestbook ORDER BY id DESC LIMIT 100) n;
 SELECT coalesce(jsonb_agg(to_jsonb(v)),'[]'::jsonb) INTO totals FROM (SELECT poll_id,count(*) FILTER(WHERE choice=0)::int AS a,count(*) FILTER(WHERE choice=1)::int AS b FROM portfolio_private.votes GROUP BY poll_id) v;
 RETURN jsonb_build_object('content',doc,'notes',notes,'totals',totals);
END; $$;

REVOKE ALL ON FUNCTION public.portfolio_admin(text,text,jsonb,text) FROM public,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.portfolio_admin(text,text,jsonb,text) TO authenticated;
