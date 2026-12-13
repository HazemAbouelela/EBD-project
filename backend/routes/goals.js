const express = require("express");
const RaceGoal = require("../models/RaceGoal");
const requireAuth = require("../middleware/auth");

const router = express.Router();

// All goal routes require a valid JWT token
router.use(requireAuth);

// GET /api/goals — list all race goals for the logged-in user (soonest raceDate first)
router.get("/", async (req, res) => {
  try {
    const goals = await RaceGoal.find({ userId: req.user.id }).sort({ raceDate: 1, createdAt: -1 });
    return res.status(200).json({ goals });
  } catch (err) {
    return res.status(500).json({ message: "Failed to load race goals", error: err.message });
  }
});

// POST /api/goals — create a new race goal
router.post("/", async (req, res) => {
  try {
    const { raceName, raceDate, targetDistanceKm, goalTime, completed } = req.body;

    if (!raceName || !raceDate || targetDistanceKm === undefined || !goalTime) {
      return res.status(400).json({
        message: "raceName, raceDate, targetDistanceKm, and goalTime are required",
      });
    }

    const parsedDistance = Number(targetDistanceKm);
    const parsedDate = new Date(raceDate);

    if (Number.isNaN(parsedDistance) || parsedDistance <= 0) {
      return res.status(400).json({ message: "targetDistanceKm must be a positive number" });
    }
    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({ message: "raceDate must be a valid date" });
    }

    const goal = await RaceGoal.create({
      userId: req.user.id,
      raceName: String(raceName).trim(),
      raceDate: parsedDate,
      targetDistanceKm: parsedDistance,
      goalTime: String(goalTime).trim(),
      completed: Boolean(completed),
    });

    return res.status(201).json({ goal });
  } catch (err) {
    return res.status(500).json({ message: "Failed to create race goal", error: err.message });
  }
});

// PUT /api/goals/:id — update or toggle completion of a race goal owned by the logged-in user
router.put("/:id", async (req, res) => {
  try {
    const goal = await RaceGoal.findById(req.params.id);
    if (!goal) {
      return res.status(404).json({ message: "Race goal not found" });
    }

    if (goal.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized to update this race goal" });
    }

    const { raceName, raceDate, targetDistanceKm, goalTime, completed } = req.body;

    if (raceName !== undefined) {
      if (!String(raceName).trim()) {
        return res.status(400).json({ message: "raceName cannot be empty" });
      }
      goal.raceName = String(raceName).trim();
    }

    if (raceDate !== undefined) {
      const parsedDate = new Date(raceDate);
      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({ message: "raceDate must be a valid date" });
      }
      goal.raceDate = parsedDate;
    }

    if (targetDistanceKm !== undefined) {
      const parsedDistance = Number(targetDistanceKm);
      if (Number.isNaN(parsedDistance) || parsedDistance <= 0) {
        return res.status(400).json({ message: "targetDistanceKm must be a positive number" });
      }
      goal.targetDistanceKm = parsedDistance;
    }

    if (goalTime !== undefined) {
      if (!String(goalTime).trim()) {
        return res.status(400).json({ message: "goalTime cannot be empty" });
      }
      goal.goalTime = String(goalTime).trim();
    }

    if (completed !== undefined) {
      goal.completed = Boolean(completed);
    }

    const updatedGoal = await goal.save();
    return res.status(200).json({ goal: updatedGoal });
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ message: "Invalid race goal ID format" });
    }
    return res.status(500).json({ message: "Failed to update race goal", error: err.message });
  }
});

// DELETE /api/goals/:id — delete a race goal owned by the logged-in user
router.delete("/:id", async (req, res) => {
  try {
    const goal = await RaceGoal.findById(req.params.id);
    if (!goal) {
      return res.status(404).json({ message: "Race goal not found" });
    }

    if (goal.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized to delete this race goal" });
    }

    await goal.deleteOne();
    return res.status(200).json({ message: "Race goal deleted", id: goal._id });
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ message: "Invalid race goal ID format" });
    }
    return res.status(500).json({ message: "Failed to delete race goal", error: err.message });
  }
});

module.exports = router;