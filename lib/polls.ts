export const polls = [
  { id: 'goose-million-v1', choices: ['Get $1 million, but an angry goose relentlessly follows you for life', 'Get $10 every time you sneeze, but every sneeze sounds like a car alarm'] },
  { id: 'teleport-wet-v1', choices: ['Teleport anywhere, but arrive soaking wet', 'Fly anywhere, but only at walking speed and two feet off the ground'] },
  { id: 'duck-narrator-v1', choices: ['Have a duck narrate every awkward moment in your life', 'Hear a perfectly timed laugh track every time you make a mistake'] },
  { id: 'fridge-argument-v1', choices: ['Get free food forever, but your fridge insults your outfit before opening', 'Get free travel forever, but every hotel room has one mysterious screaming lamp'] },
  { id: 'moon-cheese-v1', choices: ['Receive $100 every time someone mentions the moon, but you must yell “CHEESE!”', 'Never pay rent again, but your doorbell screams your full name'] },
] as const;
export type Choice = 0 | 1;
export type PollResult = { choice: Choice | null; counts: [number, number] | null };
