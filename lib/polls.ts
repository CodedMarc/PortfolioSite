export const polls = [
  { id: 'coding-superpower-v1', choices: ['Know every programming language', 'Never have to debug again'] },
  { id: 'game-world-v1', choices: ['Live inside your favorite video game', 'Create your own game world'] },
  { id: 'time-v1', choices: ['Pause time whenever you want', 'Rewind the last ten minutes'] },
  { id: 'creative-v1', choices: ['Unlimited creativity', 'Unlimited technical knowledge'] },
] as const;
export type Choice = 0 | 1;
export type PollResult = { choice: Choice | null; counts: [number, number] | null };
