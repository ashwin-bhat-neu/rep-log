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

// Lowercase singular words that must all appear in an exercise name, in any order,
// so "squats" finds "Barbell squat" and "presses" finds "Overhead press".
// The frontend's copy in utilities/toExerciseSearchTerms.js must stay in sync.
export function toExerciseSearchTerms(searchText) {
  return searchText.toLowerCase().split(/\s+/).filter(Boolean).map(toSingular);
}
