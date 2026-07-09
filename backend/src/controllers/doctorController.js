const { User } = require("../models");

// GET /api/doctors
async function listDoctors(req, res, next) {
  try {
    const doctors = await User.findAll({
      where: { role: "doctor" },
      attributes: ["id", "name", "email", "specialty"],
    });
    res.json(doctors);
  } catch (err) {
    next(err);
  }
}

module.exports = { listDoctors };
