const express = require("express");
const router = express.Router();
const pool = require("../backend/config/db");
const followupService = require("../backend/services/followup.service");

// Add Patient
router.post("/patients", async (req, res) => {
  const { patient_name, email, phone, last_visit_date } = req.body;

  const [result] = await pool.query(
    "INSERT INTO patients (patient_name, email, phone, last_visit_date) VALUES (?, ?, ?, ?)",
    [patient_name, email, phone, last_visit_date]
  );

  await followupService.scheduleFollowup(result.insertId);

  res.json({ message: "Patient added & follow-up scheduled" });
});

// Get Followups
router.get("/followups", async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM followups");
  res.json(rows);
});

module.exports = router;
