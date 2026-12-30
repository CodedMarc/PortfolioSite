# Portfolio playground
Netlify Database (Postgres) persists votes and public guestbook messages. The
`@netlify/database` dependency and migration under netlify/database/migrations
are intended to provision the database during deployment. Netlify Database
requires an eligible plan; no manual Redis credentials are required.
For local integration tests, start a local Postgres or Netlify Dev, apply
the migration, and set NETLIFY_DB_URL privately. Do not commit connection strings.
Each browser is assigned an HTTP-only random cookie; a poll has a unique
constraint on (poll_id, visitor), and vote counts are calculated from real rows.
Clearing cookies permits another vote, so this is casual polling, not identity
verification. Guestbook entries are public plain text, with length limits,
no links and a five-minute per-browser write bucket. Site owners can moderate
entries in the Netlify database interface. No fake votes or notes are seeded.
The anime screenshot is from Tokyo Ghoul season 1 episode 12, linked in the
interface to its source. The website radio plays an original instrumental;
the Roy Woods song is linked externally rather than hosted on the site.
