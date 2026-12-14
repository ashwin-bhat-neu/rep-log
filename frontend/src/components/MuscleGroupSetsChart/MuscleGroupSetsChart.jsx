import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  LinearScale,
  Tooltip,
} from "chart.js";
import PropTypes from "prop-types";
import { useEffect, useRef } from "react";
import "./MuscleGroupSetsChart.css";

// Registering only what a horizontal bar chart needs keeps the bundle smaller.
Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip);

// Bars are shaded by their share of the most trained group's sets, so the gaps stand out.
// Each color has at least 3:1 contrast on white; amber matches the Not trained callout.
const TRAINING_LEVELS = [
  {
    name: "high",
    label: "Most work",
    minimumShare: 2 / 3,
    color: "#1e40af",
  },
  {
    name: "medium",
    label: "Some work",
    minimumShare: 1 / 3,
    color: "#2f6fde",
  },
  {
    name: "low",
    label: "Little work",
    minimumShare: 0,
    color: "#d97706",
  },
];
const INK_COLOR = "#374151";
const UNTRAINED_LABEL_COLOR = "#92400e";
const UNTRAINED_ROW_COLOR = "#fef3c7";
const UNTRAINED_ROW_HEIGHT_PIXELS = 28;
const GRIDLINE_COLOR = "#eef0f3";
const BAR_THICKNESS_PIXELS = 18;
const BAR_CORNER_RADIUS_PIXELS = 4;
const ROW_HEIGHT_PIXELS = 34;
const AXIS_HEIGHT_PIXELS = 40;

function pluralize(count, singular) {
  return `${count} ${singular}${count === 1 ? "" : "s"}`;
}

function trainingLevelColor(setCount, largestSetCount) {
  const share = setCount / largestSetCount;
  return TRAINING_LEVELS.find((level) => share >= level.minimumShare).color;
}

// Paints a band behind each untrained row before the bars are drawn.
function createUntrainedRowsPlugin(muscleGroups) {
  return {
    id: "untrainedRows",
    beforeDatasetsDraw(chart) {
      const { ctx: context, chartArea, scales } = chart;
      context.save();
      context.fillStyle = UNTRAINED_ROW_COLOR;
      muscleGroups.forEach((totals, index) => {
        if (totals.setCount === 0) {
          const rowCenter = scales.y.getPixelForValue(index);
          context.fillRect(
            chartArea.left,
            rowCenter - UNTRAINED_ROW_HEIGHT_PIXELS / 2,
            chartArea.width,
            UNTRAINED_ROW_HEIGHT_PIXELS,
          );
        }
      });
      context.restore();
    },
  };
}

// Draws groups in the order given; the page sorts them so the chart and table read the same way.
export default function MuscleGroupSetsChart({ muscleGroups }) {
  const canvasRef = useRef(null);
  const chartHeightPixels =
    muscleGroups.length * ROW_HEIGHT_PIXELS + AXIS_HEIGHT_PIXELS;

  useEffect(() => {
    const largestSetCount = Math.max(
      1,
      ...muscleGroups.map((totals) => totals.setCount),
    );
    const barColors = muscleGroups.map((totals) =>
      trainingLevelColor(totals.setCount, largestSetCount),
    );
    const chart = new Chart(canvasRef.current, {
      type: "bar",
      data: {
        // Untrained groups get a text label, so they aren't marked by an empty space alone.
        labels: muscleGroups.map((totals) =>
          totals.setCount === 0
            ? `${totals.muscleGroup} · not trained`
            : totals.muscleGroup,
        ),
        datasets: [
          {
            label: "Sets",
            // Null draws no bar; a zero would still leave a hairline at the baseline.
            data: muscleGroups.map((totals) => totals.setCount || null),
            backgroundColor: barColors,
            hoverBackgroundColor: barColors,
            borderRadius: BAR_CORNER_RADIUS_PIXELS,
            borderSkipped: "start",
            barThickness: BAR_THICKNESS_PIXELS,
          },
        ],
      },
      options: {
        indexAxis: "y",
        maintainAspectRatio: false,
        animation: false,
        scales: {
          x: {
            beginAtZero: true,
            ticks: { precision: 0, color: INK_COLOR },
            grid: { color: GRIDLINE_COLOR },
            border: { display: false },
          },
          y: {
            grid: { display: false },
            border: { display: false },
            ticks: {
              color: (context) =>
                muscleGroups[context.index]?.setCount === 0
                  ? UNTRAINED_LABEL_COLOR
                  : INK_COLOR,
              font: { size: 14 },
            },
          },
        },
        plugins: {
          tooltip: {
            displayColors: false,
            callbacks: {
              title: (items) => muscleGroups[items[0].dataIndex].muscleGroup,
              label: (item) => {
                const totals = muscleGroups[item.dataIndex];
                return `${pluralize(totals.setCount, "set")} · ${pluralize(totals.exerciseCount, "exercise")}`;
              },
            },
          },
        },
      },
      plugins: [createUntrainedRowsPlugin(muscleGroups)],
    });
    return () => chart.destroy();
  }, [muscleGroups]);

  return (
    <>
      <div
        className="muscle-group-sets-chart"
        style={{ height: `${chartHeightPixels}px` }}
      >
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Bar chart of sets per muscle group. The table beside it lists the same numbers."
        />
      </div>
      {/* Decorative for screen readers, which get the same numbers from the table. */}
      <div className="muscle-group-sets-chart-key" aria-hidden="true">
        <p className="muscle-group-sets-chart-key-note">
          Shaded by sets compared with your most trained group: two thirds or
          more, one to two thirds, or under a third.
        </p>
        <ul className="muscle-group-sets-chart-legend">
          {TRAINING_LEVELS.map((level) => (
            <li key={level.name}>
              <span
                className="muscle-group-sets-chart-swatch"
                style={{ background: level.color }}
              />
              {level.label}
            </li>
          ))}
          <li>
            <span
              className="muscle-group-sets-chart-swatch"
              style={{ background: UNTRAINED_ROW_COLOR }}
            />
            Not trained
          </li>
        </ul>
      </div>
    </>
  );
}

MuscleGroupSetsChart.propTypes = {
  muscleGroups: PropTypes.arrayOf(
    PropTypes.shape({
      muscleGroup: PropTypes.string.isRequired,
      exerciseCount: PropTypes.number.isRequired,
      setCount: PropTypes.number.isRequired,
    }),
  ).isRequired,
};
