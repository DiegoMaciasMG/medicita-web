const express = require("express");
const router = express.Router();
const {
  createAppointment,
  listAppointments,
  updateStatus,
} = require("../controllers/appointmentController");
const { authenticate, authorize } = require("../middleware/authMiddleware");

router.post("/", authenticate, authorize("patient"), createAppointment);
router.get("/", authenticate, listAppointments);
router.patch("/:id/status", authenticate, authorize("doctor", "admin", "patient"), updateStatus);

module.exports = router;
