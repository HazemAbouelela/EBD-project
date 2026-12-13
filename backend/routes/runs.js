const express = require("express");
const Run = require("../models/Run");
const requireAuth = require("../middleware/auth");

const router = express.Router();

// All run routes require a valid JWT token
router.use(requireAuth);

// GET /api/runs — list all runs for the logged-in user (newest runDate first)
router.get("/", async (req, res) => {
  try {
    const runs = await Run.find({ userId: req.user.id }).sort({ runDate: -1, createdAt: -1 });
    return res.status(200).json({ runs });
  } catch (err) {
    return res.status(500).json({ message: "Failed to load runs", error: err.message });
  }
});

// POST /api/runs — create a new training run
router.post("/", async (req, res) => {
  try {
    const { title, distanceKm, durationMinutes, runDate, notes } = req.body;

    if (!title || distanceKm === undefined || durationMinutes === undefined || !runDate) {
      return res.status(400).json({
        message: "Title, distanceKm, durationMinutes, and runDate are required",
      });
    }

    const parsedDistance = Number(distanceKm);
    const parsedDuration = Number(durationMinutes);
    const parsedDate = new Date(runDate);

    if (Number.isNaN(parsedDistance) || parsedDistance <= 0) {
      return res.status(400).json({ message: "distanceKm must be a positive number" });
    }
    if (Number.isNaN(parsedDuration) || parsedDuration <= 0) {
      return res.status(400).json({ message: "durationMinutes must be a positive number" });
    }
    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({ message: "runDate must be a valid date" });
    }

    const run = await Run.create({
      userId: req.user.id,
      title: String(title).trim(),
      distanceKm: parsedDistance,
      durationMinutes: parsedDuration,
      runDate: parsedDate,
      notes: notes !== undefined ? String(notes).trim() : "",
    });

    return res.status(201).json({ run });
  } catch (err) {
    return res.status(500).json({ message: "Failed to create run", error: err.message });
  }
});

// PUT /api/runs/:id — update an existing run owned by the logged-in user
router.put("/:id", async (req, res) => {
  try {
    const run = await Run.findById(req.params.id);
    if (!run) {
      return res.status(404).json({ message: "Run not found" });
    }

    if (run.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized to update this run" });
    }

    const { title, distanceKm, durationMinutes, runDate, notes } = req.body;

    if (title !== undefined) {
      if (!String(title).trim()) {
        return res.status(400).json({ message: "Title cannot be empty" });
      }
      run.title = String(title).trim();
    }

    if (distanceKm !== undefined) {
      const parsedDistance = Number(distanceKm);
      if (Number.isNaN(parsedDistance) || parsedDistance <= 0) {
        return res.status(400).json({ message: "distanceKm must be a positive number" });
      }
      run.distanceKm = parsedDistance;
    }

    if (durationMinutes !== undefined) {
      const parsedDuration = Number(durationMinutes);
      if (Number.isNaN(parsedDuration) || parsedDuration <= 0) {
        return res.status(400).json({ message: "durationMinutes must be a positive number" });
      }
      run.durationMinutes = parsedDuration;
    }

    if (runDate !== undefined) {
      const parsedDate = new Date(runDate);
      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({ message: "runDate must be a valid date" });
      }
      run.runDate = parsedDate;
    }

    if (notes !== undefined) {
      run.notes = String(notes).trim();
    }

    const updatedRun = await run.save();
    return res.status(200).json({ run: updatedRun });
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ message: "Invalid run ID format" });
    }
    return res.status(500).json({ message: "Failed to update run", error: err.message });
  }
});

// DELETE /api/runs/:id — delete a run owned by the logged-in user
router.delete("/:id", async (req, res) => {
  try {
    const run = await Run.findById(req.params.id);
    if (!run) {
      return res.status(404).json({ message: "Run not found" });
    }

    if (run.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized to delete this run" });
    }

    await run.deleteOne();
    return res.status(200).json({ message: "Run deleted", id: run._id });
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ message: "Invalid run ID format" });
    }
    return res.status(500).json({ message: "Failed to delete run", error: err.message });
  }
});

module.exports = router;