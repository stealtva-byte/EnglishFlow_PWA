const legacyAliasGroups = [
  ["adj-009", "stage2-прилагательные-034"],
  ["verb-013", "stage2-покупки-012"],
];

function countDistinctMastery(cards, history) {
  const aliases = new Map(legacyAliasGroups.flatMap(([canonical, alias]) => [[alias, canonical]]));
  const mastered = new Set();
  for (const { id } of cards) {
    const record = history[id];
    if (record && record.correct > record.mistakes) mastered.add(aliases.get(id) || id);
  }
  return mastered.size;
}

function distinctStageCapacity(cards, boundaries) {
  const allMastered = Object.fromEntries(cards.map(({ id }) => [id, { correct: 1, mistakes: 0 }]));
  return boundaries.map((boundary) => countDistinctMastery(cards.slice(0, boundary), allMastered));
}

module.exports = { countDistinctMastery, distinctStageCapacity, legacyAliasGroups };
