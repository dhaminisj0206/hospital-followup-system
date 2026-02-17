const cron = require("node-cron");
const pool = require("../config/db");
const followupService = require("../services/followup.service");

cron.schedule("0 9 * * *", async () => {
  console.log("Running follow-up cron...");

  const [rows] = await pool.query(
    "SELECT * FROM followups WHERE followup_date = CURDATE() AND status='Pending'"
  );

  for (let followup of rows) {
    await followupService.sendFollowupEmail(followup);
  }
});
