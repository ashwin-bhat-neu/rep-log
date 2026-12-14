import { toExerciseSearchTerms } from "../domain/toExerciseSearchTerms.js";
import { escapeRegularExpression } from "../utilities/escapeRegularExpression.js";

// Dates are YYYY-MM-DD strings, so string comparison orders them correctly.
export function buildWorkoutFilterQuery(
  userId,
  { fromDate, toDate, exerciseNameFragment },
) {
  const query = { userId };
  if (fromDate || toDate) {
    query.performedOn = {};
    if (fromDate) {
      query.performedOn.$gte = fromDate;
    }
    if (toDate) {
      query.performedOn.$lte = toDate;
    }
  }
  if (exerciseNameFragment) {
    // Every search term has to appear in the same exercise, not spread across several.
    query.exercises = {
      $elemMatch: {
        $and: toExerciseSearchTerms(exerciseNameFragment).map((searchTerm) => ({
          exerciseName: {
            $regex: escapeRegularExpression(searchTerm),
            $options: "i",
          },
        })),
      },
    };
  }
  return query;
}
