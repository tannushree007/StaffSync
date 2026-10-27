
import express from "express";
import Leave from "../models/Leave.js";

const router = express.Router();

// Get all leave requests
router.get("/", async (req, res) => {
  try {
    const leaves = await Leave.find().sort({ createdAt: -1 });
    res.json({ success: true, leaves });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Submit a leave request
router.post("/", async (req, res) => {
  try {
    const { employeeName, leaveType, fromDate, toDate, reason } = req.body;

    if (!employeeName?.trim() || !fromDate || !toDate || !reason?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all required fields.",
      });
    }

    if (toDate < fromDate) {
      return res.status(400).json({
        success: false,
        message: "End date cannot be earlier than start date.",
      });
    }

    const leave = await Leave.create({
      employeeName: employeeName.trim(),
      leaveType,
      fromDate,
      toDate,
      reason: reason.trim(),
    });

    res.status(201).json({
      success: true,
      message: "Leave request submitted successfully!",
      leave,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Approve or reject a request
router.patch("/:id", async (req, res) => {
  try {
    const { status } = req.body;

    if (!["Approved", "Rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be Approved or Rejected.",
      });
    }

    const leave = await Leave.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!leave) {
      return res.status(404).json({
        success: false,
        message: "Leave request not found.",
      });
    }

    res.json({
      success: true,
      message: `Leave request ${status.toLowerCase()} successfully.`,
      leave,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;
