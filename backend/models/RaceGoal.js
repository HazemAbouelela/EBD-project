const mongoose = require("mongoose");

const raceGoalSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    raceName: {
      type: String,
      required: [true, "Race name is required"],
      trim: true,
    },
    raceDate: {
      type: Date,
      required: [true, "Race date is required"],
    },
    targetDistanceKm: {
      type: Number,
      required: [true, "Target distance (km) is required"],
      min: [0.1, "Target distance must be greater than 0"],
    },
    goalTime: {
      type: String,
      required: [true, "Goal time is required"],
      trim: true,
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("RaceGoal", raceGoalSchema);