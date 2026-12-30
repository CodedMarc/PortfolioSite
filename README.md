## CodedMarc's Pixelated Portfolio Site | https://CodedMarc.com/
![App Screenshot](https://i.ibb.co/QMf9Qvr/unknown-2022-10-13-14-03-1.png)

One of my goals for my own portfolio site was to make it unique and representative of myself.
I enjoy music, video games, and programming. One of the things that got me into programming was video games.
I would make Minecraft plugins for servers when I was 14-15 years old as a little hobby of mine. 

I've always liked the pixel aesthetic as it reminded me of older video games, and decided to go with a pixel fonts as well as a homage to Minecraft.
Luckily, I already had a pixel portrait of myself drawn, with my favorite colors in the background, a few years ago created by a creator on Fiverr.
I wanted my site to match the aesthetic of my pixel portrait, as well as have some videogame-esque to it.
Lastly, I wanted to add some chill, relaxing lofi background music that could be muted. 




## Tech Stack

**Client:** Next.js, React Hooks, ChakraUI, SCSS


## Interactive portfolio

The hero and original animated background are retained. Story Mode now uses a
keyboard-accessible, optional RPG dialogue, and the Side Quest includes three
anonymous browser-based Would You Rather polls. The older Projects and Contact
components remain in the repository but are not rendered.

### Enable real voting

1. Create a Redis database with a REST endpoint and token (e.g. Upstash Redis).
2. Copy `.env.example` into `.env.local` and enter the two server-only credentials.
3. Set those same variables in your Next.js hosting provider's environment and
   redeploy. The deployment must support Next.js API routes and Node.js 18+.
4. Use a different `POLL_REDIS_PREFIX` for preview deployments.

Votes persist in Redis, with a single atomic operation preventing repeat votes
from the same random browser cookie. Results are returned only after voting.
This is casual polling, not identity verification; clearing cookies or using a
different browser permits another vote. No IP, name, or email is stored in the
poll database. When the database is not configured or unavailable, the UI
shows an unavailable message rather than fake data.

Run `npm run dev` to preview the site; run `node --test tests/polls.test.cjs`
to check the poll helpers and storage request/response handling.
