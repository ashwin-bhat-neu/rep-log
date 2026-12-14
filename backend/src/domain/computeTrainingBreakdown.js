import { MUSCLE_GROUPS } from "./muscleGroups.js";

function muscleGroupsWithSetCount(muscleGroupTotals, setCount) {
  return muscleGroupTotals
    .filter((totals) => totals.setCount === setCount)
    .map((totals) => totals.muscleGroup);
}

// Exercises are grouped by name ignoring case and spacing, keeping the first spelling and muscle group seen.
function computeExerciseTotals(workouts) {
  const totalsByExerciseName = new Map();
  for (const workout of workouts) {
    const exerciseNamesInWorkout = new Set();
    for (const exercise of workout.exercises) {
      const exerciseName = exercise.exerciseName.trim();
      const groupingKey = exerciseName.toLowerCase();
      if (!totalsByExerciseName.has(groupingKey)) {
        totalsByExerciseName.set(groupingKey, {
          exerciseName,
          muscleGroup: exercise.targetMuscleGroup,
          workoutCount: 0,
          setCount: 0,
        });
      }
      const totals = totalsByExerciseName.get(groupingKey);
      totals.setCount += exercise.sets.length;
      // An exercise logged twice in one session still counts as one workout.
      if (!exerciseNamesInWorkout.has(groupingKey)) {
        exerciseNamesInWorkout.add(groupingKey);
        totals.workoutCount += 1;
      }
    }
  }
  return [...totalsByExerciseName.values()].sort(
    (first, second) =>
      second.setCount - first.setCount ||
      first.exerciseName.localeCompare(second.exerciseName),
  );
}

// Every muscle group is listed, including ones with no sets, so gaps are visible rather than missing.
// Most and least trained only compare groups that were trained; ties list every tied group.
export function computeTrainingBreakdown(workouts) {
  const totalsByMuscleGroup = new Map(
    MUSCLE_GROUPS.map((muscleGroup) => [
      muscleGroup,
      { muscleGroup, exerciseCount: 0, setCount: 0 },
    ]),
  );
  let exerciseCount = 0;
  let setCount = 0;
  for (const workout of workouts) {
    for (const exercise of workout.exercises) {
      const totals = totalsByMuscleGroup.get(exercise.targetMuscleGroup);
      if (!totals) {
        continue;
      }
      totals.exerciseCount += 1;
      totals.setCount += exercise.sets.length;
      exerciseCount += 1;
      setCount += exercise.sets.length;
    }
  }

  const muscleGroupTotals = [...totalsByMuscleGroup.values()];
  const trainedSetCounts = muscleGroupTotals
    .map((totals) => totals.setCount)
    .filter((groupSetCount) => groupSetCount > 0);
  const hasTraining = trainedSetCounts.length > 0;
  return {
    workoutCount: workouts.length,
    exerciseCount,
    setCount,
    muscleGroups: muscleGroupTotals,
    mostTrainedMuscleGroups: hasTraining
      ? muscleGroupsWithSetCount(
          muscleGroupTotals,
          Math.max(...trainedSetCounts),
        )
      : [],
    leastTrainedMuscleGroups: hasTraining
      ? muscleGroupsWithSetCount(
          muscleGroupTotals,
          Math.min(...trainedSetCounts),
        )
      : [],
    untrainedMuscleGroups: muscleGroupsWithSetCount(muscleGroupTotals, 0),
    exercises: computeExerciseTotals(workouts),
  };
}
