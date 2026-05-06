const express = require("express");
const router = express.Router();
const db = require("../db");

/* 1) Total Employees */
router.get("/total-employees", (req, res) => {
  db.query("SELECT COUNT(*) AS total FROM employees", (err, result) => {
    if (err) throw err;
    res.json(result[0]);
  });
});

/* 2) Present Today */
router.get("/present-today", (req, res) => {
  const sql = `
    SELECT COUNT(*) AS present
    FROM attendance
    WHERE date = CURDATE()
  `;

  db.query(sql, (err, result) => {
    if (err) throw err;
    res.json(result[0]);
  });
});

/* 3) Absent Today */
router.get("/absent-today", (req, res) => {
  const sql = `
    SELECT COUNT(*) AS absent
    FROM employees
    WHERE name NOT IN (
      SELECT employee_name
      FROM attendance
      WHERE date = CURDATE()
    )
  `;

  db.query(sql, (err, result) => {
    if (err) throw err;
    res.json(result[0]);
  });
});

/* 4) Work Hours (all-time, by date, or by month/year) */
router.get("/work-hours", (req, res) => {
  const { date, month, year } = req.query;
  const hasDate = Boolean(date);
  const hasMonthYear = Boolean(month) && Boolean(year);

  const sql = hasDate
    ? `
      SELECT
        a.employee_name AS name,
        ROUND(SUM(
          TIME_TO_SEC(TIMEDIFF(a.logout1, a.login1)) +
          IFNULL(TIME_TO_SEC(TIMEDIFF(a.logout2, a.login2)), 0)
        ) / 3600, 2) AS hours
      FROM attendance a
      WHERE a.date = ?
      GROUP BY a.employee_name
      ORDER BY a.employee_name
    `
    : hasMonthYear
    ? `
      SELECT
        a.employee_name AS name,
        ROUND(SUM(
          TIME_TO_SEC(TIMEDIFF(a.logout1, a.login1)) +
          IFNULL(TIME_TO_SEC(TIMEDIFF(a.logout2, a.login2)), 0)
        ) / 3600, 2) AS hours
      FROM attendance a
      WHERE MONTH(a.date) = ? AND YEAR(a.date) = ?
      GROUP BY a.employee_name
      ORDER BY a.employee_name
    `
    : `
      SELECT
        a.employee_name AS name,
        ROUND(SUM(
          TIME_TO_SEC(TIMEDIFF(a.logout1, a.login1)) +
          IFNULL(TIME_TO_SEC(TIMEDIFF(a.logout2, a.login2)), 0)
        ) / 3600, 2) AS hours
      FROM attendance a
      GROUP BY a.employee_name
      ORDER BY a.employee_name
    `;

  const params = hasDate ? [date] : hasMonthYear ? [Number(month), Number(year)] : [];

  db.query(sql, params, (err, result) => {
    if (err) throw err;
    res.json(result);
  });
});

/* 4b) Work Hours by Month (strict month/year filter) */
router.get("/work-hours-monthly", (req, res) => {
  const month = Number(req.query.month);
  const year = Number(req.query.year);

  if (!month || !year || month < 1 || month > 12) {
    return res.status(400).json({ message: "month and year are required" });
  }

  const sql = `
    SELECT
      a.employee_name AS name,
      ROUND(SUM(
        TIME_TO_SEC(TIMEDIFF(a.logout1, a.login1)) +
        IFNULL(TIME_TO_SEC(TIMEDIFF(a.logout2, a.login2)), 0)
      ) / 3600, 2) AS hours
    FROM attendance a
    WHERE YEAR(a.date) = ? AND MONTH(a.date) = ?
    GROUP BY a.employee_name
    ORDER BY a.employee_name
  `;

  db.query(sql, [year, month], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
});

/* 5) Attendance Trend */
router.get("/attendance-trend", (req, res) => {
  const sql = `
    SELECT date,
           COUNT(*) AS present
    FROM attendance
    GROUP BY date
    ORDER BY date DESC
    LIMIT 7
  `;

  db.query(sql, (err, result) => {
    if (err) throw err;
    res.json(result.reverse());
  });
});

/* 6) Available months that have attendance data */
router.get("/available-months", (req, res) => {
  const sql = `
    SELECT
      YEAR(date) AS year,
      MONTH(date) AS month
    FROM attendance
    GROUP BY YEAR(date), MONTH(date)
    ORDER BY YEAR(date) DESC, MONTH(date) DESC
  `;

  db.query(sql, (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
});

module.exports = router;
