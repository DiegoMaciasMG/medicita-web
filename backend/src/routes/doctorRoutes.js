const express = require("express");
const router = express.Router();
const { listDoctors } = require("../controllers/doctorController");
const { authenticate } = require("../middleware/authMiddleware");

router.get("/", authenticate, listDoctors);

module.exports = router;
