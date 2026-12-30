# Portfolio playground

The existing hero and background are preserved. Projects and Contact are no longer rendered; their old components remain for future reuse.

## Voting setup

Create a Redis database with an Upstash-compatible REST endpoint. Configure `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in the server-side environment (including preview and production deployments). Use separate databases for preview and production if you want independent votes. Do not use NEXT_PUBLIC variables or commit credentials.

Use Node.js 18+ with native fetch. Install dependencies with npm ci, start with npm run dev, and open localhost:3000. Run npm run build before deploying. The site can render without credentials, but voting clearly reports unavailable instead of fabricating totals. API routes require a hosting runtime supporting Next.js server functions, not a static export.

Each browser gets a random first-party HTTP-only cookie lasting one year, used for one vote per question. Redis updates the vote and counter atomically, including simultaneous retries. Votes are not linked to an account; clearing cookies or switching browsers can permit another vote. This is a casual poll, not an election-quality anti-abuse mechanism. Question IDs should be versioned if answer text changes materially.

## Manual checks

- Scroll gradually on phone and desktop; arrow keys and Space retain native behavior.
- Open Story Mode, reveal, navigate chapters, replay, skip; check reduced-motion preference.
- With Redis configured, choose an answer, reload, confirm the same result; use a second private browser to vote on the other answer and check shared percentages. Try the same poll again; only the original vote counts.
- Without Redis, verify an honest unavailable/retry state.
- Play Pixel Memory until an incorrect answer and restart.
