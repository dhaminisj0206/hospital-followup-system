const pool = require("../config/db");
const transporter = require("../config/mailer");

exports.scheduleFollowup = async (patientId) => {
  const followupDays = process.env.FOLLOWUP_DAYS || 7;

  const [rows] = await pool.query(
    "SELECT last_visit_date FROM patients WHERE id = ?",
    [patientId]
  );

  if (!rows.length) return;

  const lastVisit = new Date(rows[0].last_visit_date);
  lastVisit.setDate(lastVisit.getDate() + parseInt(followupDays));

  await pool.query(
    "INSERT INTO followups (patient_id, followup_date) VALUES (?, ?)",
    [patientId, lastVisit]
  );
};

exports.sendFollowupEmail = async (followup) => {
  const [patient] = await pool.query(
    "SELECT * FROM patients WHERE id = ?",
    [followup.patient_id]
  );

  if (!patient.length) return;

  try {
    await transporter.sendMail({
      from: process.env.MAIL_FROM,
      to: patient[0].email,
      subject: "Hospital Follow-up Reminder",
      html: `
        <div style="font-family: Arial, sans-serif; line-height:1.6;">
    <h2 style="color:#2c3e50;">Hospital Follow-up Reminder</h2>

    <p>Dear <strong>${patient[0].patient_name}</strong>,</p>

    <p>
      We hope you are doing well.
      This is a friendly reminder regarding your scheduled medical follow-up.
    </p>

    <p>
      Kindly contact our hospital to book your appointment at your earliest convenience.
    </p>

    <br/>

    <p>
      📞 Phone: +91 7406499999 <br/>
      📧 Email: query@hcgel.com
    </p>

    <br/>

    <p>Best Regards,<br/>
    <strong>Health Care Global team</strong></p>

    <hr/>
    <small>This is an automated email. Please do not reply directly to this message.</small>
  </div>
      `,
    });

    await pool.query(
      "UPDATE followups SET status='Sent', sent_at=NOW() WHERE id=?",
      [followup.id]
    );
  } catch (error) {
    await pool.query(
      "UPDATE followups SET status='Failed' WHERE id=?",
      [followup.id]
    );
  }
};
