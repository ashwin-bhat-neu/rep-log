// Shortest word that is singularized, so short names like "abs" and "bus" are left alone.
const MINIMUM_PLURAL_WORD_LENGTH = 4;

function toSingular(word) {
  if (word.length < MINIMUM_PLURAL_WORD_LENGTH || word.endsWith("ss")) {
    return word;
  }
  if (/(ss|x|ch|sh)es$/.test(word)) {
    return word.slice(0, -2);
  }
  return word.endsWith("s") ? word.slice(0, -1) : word;
}

// Same rule as the backend's domain/toExerciseSearchTerms.js, which filters the workouts,
// so a card shows exactly the exercises that made it match.
export function toExerciseSearchTerms(searchText) {
  return searchText.toLowerCase().split(/\s+/).filter(Boolean).map(toSingular);
}

export function matchesExerciseSearchTerms(exerciseName, searchTerms) {
  const normalizedName = exerciseName.toLowerCase();
  return searchTerms.every((searchTerm) => normalizedName.includes(searchTerm));
}
