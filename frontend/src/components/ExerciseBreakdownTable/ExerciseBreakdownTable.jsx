import PropTypes from "prop-types";
import MuscleGroupTag from "../MuscleGroupTag/MuscleGroupTag.jsx";
import "./ExerciseBreakdownTable.css";

// Listed most sets first, as the backend sorts them.
export default function ExerciseBreakdownTable({ exercises }) {
  return (
    <table className="exercise-breakdown-table">
      <caption className="exercise-breakdown-table-caption">
        By exercise
      </caption>
      <thead>
        <tr>
          <th scope="col">Exercise</th>
          <th scope="col">Muscle group</th>
          <th scope="col">Workouts</th>
          <th scope="col">Sets</th>
        </tr>
      </thead>
      <tbody>
        {exercises.map((totals) => (
          <tr key={totals.exerciseName}>
            <th scope="row">{totals.exerciseName}</th>
            <td>
              <MuscleGroupTag muscleGroup={totals.muscleGroup} />
            </td>
            <td>{totals.workoutCount}</td>
            <td>{totals.setCount}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

ExerciseBreakdownTable.propTypes = {
  exercises: PropTypes.arrayOf(
    PropTypes.shape({
      exerciseName: PropTypes.string.isRequired,
      muscleGroup: PropTypes.string.isRequired,
      workoutCount: PropTypes.number.isRequired,
      setCount: PropTypes.number.isRequired,
    }),
  ).isRequired,
};
