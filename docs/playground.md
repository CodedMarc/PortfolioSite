# Portfolio playground

Supabase PostgreSQL persists real votes and public notebook messages. Apply
supabase/migrations/20261230120000_community.sql in a dedicated Supabase project.
Generate a cryptographically random backend token and insert its SHA-256
digest in portfolio_private.backend_credentials (singleton=true). Set the
original token as a secret Netlify function environment variable
PORTFOLIO_BACKEND_TOKEN. Also set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY
from that project. Never commit the token or use a NEXT_PUBLIC_ variable.

Only the two narrowly scoped RPCs are exposed to the Supabase anon role; both
require the backend token. Tables, raw visitor IDs and credential hashes are
in a private schema. Votes are unique per question and visitor cookie;
clearing cookies can allow repeat votes. Guestbook entries have length limits,
no links, a five-minute per-browser write bucket, and pagination. Manage
inappropriate notes through the Supabase table editor in portfolio_private.
Do not seed fake votes or notes in production.

The original hero, pixel scenes, public notebook, radio and room are part of
the Next.js site. The Tokyo Ghoul episode 12 still is linked to its source in
the interface; the Roy Woods song is linked externally, not hosted here.
