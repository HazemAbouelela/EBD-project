const mongoose = require("mongoose");

const runSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Run title is required"],
      trim: true,
    },
    distanceKm: {
      type: Number,
      required: [true, "Distance (km) is required"],
      min: [0.05, "Distance must be greater than 0"],
    },
    durationMinutes: {
      type: Number,
      required: [true, "Duration (minutes) is required"],
      min: [0.1, "Duration must be greater than 0"],
    },
    runDate: {
      type: Date,
      required: [true, "Run date is required"],
    },
    notes: {
      type: String,
      default: "",
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Run", runSchema);