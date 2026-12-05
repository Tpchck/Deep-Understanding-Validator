-- Daily usage limits and per-session AI call caps.
-- Run this in the Supabase SQL Editor.
--
-- The limits live in the functions below, not in the app, so a client
-- calling the RPCs directly cannot raise them. Tables have RLS enabled
-- with no policies: they are only reachable through these functions.

CREATE TABLE IF NOT EXISTS public.daily_usage (
  day date NOT NULL,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  sessions integer NOT NULL DEFAULT 0,
  CONSTRAINT daily_usage_pkey PRIMARY KEY (day, user_id)
);

CREATE TABLE IF NOT EXISTS public.session_usage (
  session_id uuid NOT NULL,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  ai_calls integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT session_usage_pkey PRIMARY KEY (session_id)
);

ALTER TABLE public.daily_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.session_usage ENABLE ROW LEVEL SECURITY;

-- Limits (edit here):
--   guest (anonymous) user: 3 sessions per day
--   registered user:       10 sessions per day
--   whole app:             25 sessions per day (Gemini free tier)
--   AI calls per session:   8 (1 question + up to 4 answers + up to 3 follow-ups)
CREATE OR REPLACE FUNCTION public.duv_limits()
RETURNS TABLE (guest_daily integer, user_daily integer, global_daily integer, calls_per_session integer)
LANGUAGE sql IMMUTABLE
AS $$ SELECT 3, 10, 25, 8 $$;

-- Usage for the current user today (UTC).
CREATE OR REPLACE FUNCTION public.get_usage_today()
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  uid uuid := auth.uid();
  today date := (now() AT TIME ZONE 'utc')::date;
  lim record;
  is_guest boolean := coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false);
  mine integer;
  total integer;
  user_limit integer;
BEGIN
  IF uid IS NULL THEN
    RETURN json_build_object('error', 'unauthenticated');
  END IF;
  SELECT * INTO lim FROM duv_limits();
  user_limit := CASE WHEN is_guest THEN lim.guest_daily ELSE lim.user_daily END;
  SELECT coalesce(sum(sessions), 0) INTO total FROM daily_usage WHERE day = today;
  SELECT coalesce(max(sessions), 0) INTO mine FROM daily_usage WHERE day = today AND user_id = uid;
  RETURN json_build_object(
    'used', mine,
    'limit', user_limit,
    'global_used', total,
    'global_limit', lim.global_daily,
    'is_guest', is_guest
  );
END;
$$;

-- Reserve one session for today. Returns 'ok', 'user_limit', 'global_limit' or 'unauthenticated'.
CREATE OR REPLACE FUNCTION public.claim_session_slot(p_session uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  uid uuid := auth.uid();
  today date := (now() AT TIME ZONE 'utc')::date;
  lim record;
  is_guest boolean := coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false);
  mine integer;
  total integer;
  user_limit integer;
BEGIN
  IF uid IS NULL THEN
    RETURN 'unauthenticated';
  END IF;
  SELECT * INTO lim FROM duv_limits();
  -- Computed here: a CASE ... THEN inside an IF condition breaks the PL/pgSQL parser.
  user_limit := CASE WHEN is_guest THEN lim.guest_daily ELSE lim.user_daily END;

  -- Serialize claims so two requests cannot both take the last slot.
  PERFORM pg_advisory_xact_lock(hashtext('duv_daily_usage'));

  SELECT coalesce(sum(sessions), 0) INTO total FROM daily_usage WHERE day = today;
  IF total >= lim.global_daily THEN
    RETURN 'global_limit';
  END IF;

  SELECT coalesce(max(sessions), 0) INTO mine FROM daily_usage WHERE day = today AND user_id = uid;
  IF mine >= user_limit THEN
    RETURN 'user_limit';
  END IF;

  INSERT INTO daily_usage (day, user_id, sessions) VALUES (today, uid, 1)
  ON CONFLICT (day, user_id) DO UPDATE SET sessions = daily_usage.sessions + 1;

  INSERT INTO session_usage (session_id, user_id) VALUES (p_session, uid)
  ON CONFLICT (session_id) DO NOTHING;

  RETURN 'ok';
END;
$$;

-- Count one AI call against a session the current user owns.
-- Returns 'ok', 'session_limit', 'not_found' or 'unauthenticated'.
CREATE OR REPLACE FUNCTION public.claim_ai_call(p_session uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  uid uuid := auth.uid();
  lim record;
  updated integer;
BEGIN
  IF uid IS NULL THEN
    RETURN 'unauthenticated';
  END IF;
  SELECT * INTO lim FROM duv_limits();

  UPDATE session_usage
     SET ai_calls = ai_calls + 1
   WHERE session_id = p_session
     AND user_id = uid
     AND ai_calls < lim.calls_per_session;
  GET DIAGNOSTICS updated = ROW_COUNT;

  IF updated = 1 THEN
    RETURN 'ok';
  END IF;
  IF EXISTS (SELECT 1 FROM session_usage WHERE session_id = p_session AND user_id = uid) THEN
    RETURN 'session_limit';
  END IF;
  RETURN 'not_found';
END;
$$;

REVOKE ALL ON FUNCTION public.get_usage_today() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.claim_session_slot(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.claim_ai_call(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_usage_today() TO authenticated;
GRANT EXECUTE ON FUNCTION public.claim_session_slot(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.claim_ai_call(uuid) TO authenticated;
