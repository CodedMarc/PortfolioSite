const POLLS = [
  { id: 'coding-or-creativity-v1', question: 'Would you rather…', options: ['Have unlimited coding knowledge', 'Have unlimited creativity'] },
  { id: 'debug-or-rewrite-v1', question: 'Would you rather…', options: ["Debug someone else's code", 'Rewrite it from scratch'] },
  { id: 'past-or-future-v1', question: 'Would you rather…', options: ['Travel to the past', 'Travel to the future'] },
];

function getPoll(id) {
  return POLLS.find(poll => poll.id === id);
}

function percentages(a, b) {
  const total = a + b;
  const first = total ? Math.round(a / total * 100) : 0;
  return total ? [first, 100 - first] : [0, 0];
}

module.exports = { POLLS, getPoll, percentages };
