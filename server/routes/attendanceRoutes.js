
import express from "express";
import mongoose from "mongoose";
import Attendance from "../models/Attendance.js";

const router = express.Router();

// Get all attendance records
router.get("/", async (req, res) => {
  try {
    const records = await Attendance.find()
      .populate("employeeId", "name email employeeId");

    res.json({ success: true, data: records });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Mark attendance
router.post("/", async (req, res) => {
  try {
    const { employeeId, date, status } = req.body;

    if (!mongoose.isValidObjectId(employeeId)) {
      return res.status(400).json({
        success: false,
        message: "A valid employee database ID is required.",
      });
    }

    if (!date || !["Present", "Absent", "Half Day", "Leave"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Provide a valid date and attendance status.",
      });
    }

    const record = await Attendance.findOneAndUpdate(
      { employeeId, date },
      { employeeId, date, status },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: "Attendance saved successfully!",
      data: record,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;
