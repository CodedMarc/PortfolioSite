# Portfolio playground

Supabase PostgreSQL persists real votes and public notebook messages. Apply
supabase/migrations/20261230120000_community.sql in a dedicated Supabase project.
Apply all checked-in migrations in order. Set SUPABASE_URL and
SUPABASE_PUBLISHABLE_KEY in Netlify. No database secret is required.
Public RPCs expose only aggregate poll choices and public notes; raw visitor
IDs and tables are private. Admin RPCs require a verified administrator JWT.
Votes are unique per question and visitor cookie;
clearing cookies can allow repeat votes. Guestbook entries have length limits,
no links, a five-minute per-browser write bucket, and pagination. Manage
inappropriate notes through the Supabase table editor in portfolio_private.
Do not seed fake votes or notes in production.

The original hero, pixel scenes, public notebook, radio and room are part of
the Next.js site. The Tokyo Ghoul episode 12 still is linked to its source in
the interface; the Roy Woods song is linked externally, not hosted here.

## Admin
Open /admin and sign in using the existing verified administrator email and password.
Public admin registration is disabled in the UI and API. The sole authorized account is provisioned through Supabase Auth; account recovery is handled by the project administrator. Other accounts, even if authenticated, cannot access admin RPCs. All content mutations
require a verified Supabase Auth session matching PORTFOLIO_ADMIN_EMAIL.
Images are limited to 650 KB each (JPEG/PNG/WebP); keep the combined upload small.
Published edits replace the content document; public pages use the last saved
document. New poll options create a new ID, preserving old vote counts.
The Roy Woods track links to the official Spotify album rather than hosting audio.

## Arcade refresh
Blackjack and six-light roulette use virtual credits only. The wallet starts at $100, persists in localStorage and has no real-world value. Pixel Memory records inputs synchronously; repeated correct tiles are accepted even when tapped rapidly. Closing a blackjack game forfeits an unfinished virtual stake.
The Death Note background is a Light/Ryuk anime still sourced from https://tv-programme.com/death-note-dessin-anime/episodes (artwork belongs to its respective rights holders).
The Story Mode uses a memory trail; photos appear only when uploaded, and opening a memory displays the full image.

## Casino refresh
Games expand in the arcade rather than using dialogs. The cash balance is fictional, locally stored, and resettable; there are no real deposits or withdrawals. Blackjack deals cards sequentially, supports one split of equal ranks, one-card-only split aces, double on two-card hands, and dealer stands on 17; split 21 pays even money. European roulette has 37 pockets, straight-up and outside bets, and an animated wheel whose selected pocket aligns with the ball. Russian roulette uses an original decorative Western cartoon prop as part of a non-graphic chance game. Pixel Memory registers a pointer-down exactly once, with keyboard activation as a separate path. The Death Note background is a Light Yagami still from https://www.imdb.com/title/tt0990611/mediaviewer/rm2498827264/ ; rights belong to the respective owners.

## Scene refinements
The hero artwork remains viewport-fixed, while the interests backdrop crossfades over its extended lower edge. Story Mode uses the original connected trail with Travel, Career and Life categories. The Death Note background is a finale still of Light Yagami laughing, sourced from https://www.distractify.com/p/worst-tv-series-finales-of-all-time (artwork belongs to the respective rights holders).
