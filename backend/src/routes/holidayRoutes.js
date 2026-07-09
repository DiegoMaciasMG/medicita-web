const express = require("express");
const router = express.Router();
const { holidays } = require("../controllers/holidayController");
const { authenticate } = require("../middleware/authMiddleware");

router.get("/", authenticate, holidays);

module.exports = router;
