export const polls = [
  { id: 'coding-superpower-v1', choices: ['Know every programming language', 'Never have to debug again'] },
  { id: 'game-world-v1', choices: ['Live inside your favorite video game', 'Create your own game world'] },
  { id: 'time-v1', choices: ['Pause time whenever you want', 'Rewind the last ten minutes'] },
  { id: 'creative-v1', choices: ['Unlimited creativity', 'Unlimited technical knowledge'] },
  { id: 'pigeon-v1', choices: ['Explain your code to a hostile pigeon', 'Let the pigeon review your pull request'] },
  { id: 'boss-v1', choices: ['Fight one horse-sized bug', 'Debug a hundred bug-sized horses'] },
] as const;
export type Choice = 0 | 1;
export type PollResult = { choice: Choice | null; counts: [number, number] | null };

