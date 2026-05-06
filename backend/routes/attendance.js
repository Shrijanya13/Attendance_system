const router = require("express").Router();
const db = require("../db");

const DEFAULT_MONTHLY_PAID_LEAVE = 2;
const DEFAULT_YEARLY_PAID_LEAVE = 12;

const countWorkDays = (year, month) => {
  const last = new Date(year, month, 0).getDate();
  let count = 0;

  for (let day = 1; day <= last; day++) {
    const dt = new Date(year, month - 1, day);
    if (dt.getDay() !== 0) count++; // 0 = Sunday
  }

  return count;
};


// ===============================
// 1️⃣ GET ALL ATTENDANCE
// ===============================
router.get("/", (req, res) => {
  db.query("SELECT * FROM attendance ORDER BY date", (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
});


// ===============================
// 2️⃣ ADD ATTENDANCE
// ===============================
router.post("/", (req, res) => {
  const data = req.body;

  db.query(
    `INSERT INTO attendance
    (employee_id, employee_name, department, date, login1, logout1, login2, logout2)
    VALUES (?,?,?,?,?,?,?,?)`,
    [
      data.employee_id,
      data.employee_name,
      data.department,
      data.date,
      data.login1,
      data.logout1,
      data.login2 || null,
      data.logout2 || null
    ],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Attendance Added" });
    }
  );
});


// ===============================
// 3️⃣ MONTHLY ATTENDANCE
// ===============================
router.get("/monthly", (req, res) => {
  const { month, employee_id } = req.query;

  let sql = `
    SELECT *
    FROM attendance
    WHERE MONTH(date) = ?
  `;
  let params = [month];

  if (employee_id) {
    sql += " AND employee_id = ?";
    params.push(employee_id);
  }

  sql += " ORDER BY date";

  db.query(sql, params, (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
});


// ===============================
// 4️⃣ SUMMARY CARDS (Auto Calculate Work & Idle)
// ===============================
router.get("/summary", (req, res) => {
  const { month, employee_id } = req.query;

  let sql = `
    SELECT
      SEC_TO_TIME(SUM(
        TIME_TO_SEC(TIMEDIFF(logout1, login1)) +
        IFNULL(TIME_TO_SEC(TIMEDIFF(logout2, login2)),0)
      )) AS total_work,

      SEC_TO_TIME(SUM(
        IFNULL(TIME_TO_SEC(TIMEDIFF(login2, logout1)),0)
      )) AS total_idle

    FROM attendance
    WHERE MONTH(date) = ?
  `;
  let params = [month];

  if (employee_id) {
    sql += " AND employee_id = ?";
    params.push(employee_id);
  }

  db.query(sql, params, (err, result) => {
    if (err) return res.status(500).json(err);

    res.json({
      totalWork: result[0].total_work || "00:00:00",
      idleTime: result[0].total_idle || "00:00:00"
    });
  });
});


// ===============================
// 5️⃣ DAILY ATTENDANCE REPORT (Present/Absent Count)
// ===============================
router.get("/report/daily", (req, res) => {
  const { month, year } = req.query;
  const y = year || new Date().getFullYear();
  const m = month || new Date().getMonth() + 1;

  let sql = `
    SELECT
      DATE(a.date) AS report_date,
      COUNT(DISTINCT a.employee_id) AS present_count,
      (SELECT COUNT(*) FROM employees) - COUNT(DISTINCT a.employee_id) AS absent_count,
      (SELECT COUNT(*) FROM employees) AS total_employees
    FROM attendance a
    WHERE YEAR(a.date) = ? AND MONTH(a.date) = ?
    GROUP BY DATE(a.date)
    ORDER BY report_date ASC
  `;

  db.query(sql, [y, m], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
});


// ===============================
// 6️⃣ COMPREHENSIVE ANALYSIS
// ===============================
router.get("/analysis/summary", (req, res) => {
  // Get total present days per employee, department stats, etc.
  const queries = [
    // Total employees
    `SELECT COUNT(*) as total_employees FROM employees`,
    
    // Total attendance records
    `SELECT COUNT(*) as total_records FROM attendance`,
    
    // Employees with attendance records (present at least once)
    `SELECT COUNT(DISTINCT employee_id) as employees_with_attendance FROM attendance`,
    
    // Department-wise breakdown
    `SELECT 
      e.department_id,
      d.name as department,
      COUNT(DISTINCT e.id) as total_dept_employees,
      COUNT(DISTINCT a.employee_id) as employees_attended,
      COUNT(a.id) as attendance_records
    FROM employees e
    LEFT JOIN departments d ON e.department_id = d.id
    LEFT JOIN attendance a ON e.id = a.employee_id
    GROUP BY e.department_id, d.name`,
    
    // Employee-wise analysis
    `SELECT 
      a.employee_id,
      a.employee_name,
      a.department,
      COUNT(DISTINCT DATE(a.date)) as days_present,
      MIN(DATE(a.date)) as first_attendance,
      MAX(DATE(a.date)) as last_attendance,
      COUNT(a.id) as total_sessions
    FROM attendance a
    GROUP BY a.employee_id, a.employee_name, a.department
    ORDER BY days_present DESC`,
    
    // Date-wise summary (last 30 days)
    `SELECT 
      DATE(date) as attendance_date,
      COUNT(DISTINCT employee_id) as present_count,
      (SELECT COUNT(*) FROM employees) - COUNT(DISTINCT employee_id) as absent_count
    FROM attendance
    WHERE DATE(date) >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
    GROUP BY DATE(date)
    ORDER BY attendance_date DESC`
  ];

  let results = {};
  let completed = 0;

  queries.forEach((query, index) => {
    const labels = [
      "totalEmployees",
      "totalAttendanceRecords",
      "employeesWithAttendance",
      "departmentWise",
      "employeeWise",
      "dateWiseSummary"
    ];

    db.query(query, (err, result) => {
      if (!err) {
        results[labels[index]] = result;
      }
      completed++;

      if (completed === queries.length) {
        // Calculate additional metrics
        const totalEmp = results.totalEmployees[0]?.total_employees || 0;
        const empAttended = results.employeesWithAttendance[0]?.employees_with_attendance || 0;

        const analysis = {
          summary: {
            totalEmployees: totalEmp,
            employeesWithAttendance: empAttended,
            employeesAbsent: totalEmp - empAttended,
            attendanceRate: totalEmp > 0 ? ((empAttended / totalEmp) * 100).toFixed(2) : 0,
            totalAttendanceRecords: results.totalAttendanceRecords[0]?.total_records || 0
          },
          departmentWise: results.departmentWise,
          employeeWise: results.employeeWise.slice(0, 50), // Top 50 employees
          last30Days: results.dateWiseSummary
        };

        res.json(analysis);
      }
    });
  });
});


// ===============================
// 7️⃣ GET ATTENDANCE BY EMPLOYEE + MONTH (WITH ABSENT DAYS)
// ===============================
router.get("/employee/:id", (req, res) => {
  const employeeId = req.params.id;
  const { month, year } = req.query;
  const y = year || new Date().getFullYear();
  const m = month || new Date().getMonth() + 1;
  console.log("GET /attendance/employee/", employeeId, "month", m, "year", y);

  // compute first and last day of requested month
  const startDate = `${y}-${String(m).padStart(2, "0")}-01`;
  const endDateObj = new Date(y, m, 0); // day 0 of next month -> last of this month
  const endDate = `${y}-${String(m).padStart(2, "0")}-${String(
    endDateObj.getDate()
  ).padStart(2, "0")}`;

  const sql = `
    WITH RECURSIVE all_dates AS (
      SELECT DATE(?) AS dt
      UNION ALL
      SELECT DATE_ADD(dt, INTERVAL 1 DAY)
      FROM all_dates
      WHERE dt < DATE(?)
    )

    SELECT 
      d.dt AS date,
      COALESCE(a.employee_id, ?) AS employee_id,
      a.employee_name,
      a.department,
      a.login1,
      a.logout1,
      a.login2,
      a.logout2,
      CASE 
        WHEN a.employee_id IS NOT NULL THEN 'Present'
        ELSE 'Absent'
      END AS status,
      -- compute work_hours only for present days
      CASE
        WHEN a.login1 IS NULL THEN NULL
        ELSE SEC_TO_TIME(
          IFNULL(TIME_TO_SEC(TIMEDIFF(a.logout1, a.login1)), 0) +
          IFNULL(TIME_TO_SEC(TIMEDIFF(a.logout2, a.login2)), 0)
        )
      END AS work_hours
    FROM all_dates d
    LEFT JOIN attendance a 
      ON a.date = d.dt 
      AND a.employee_id = ?
    WHERE DAYOFWEEK(d.dt) != 1      -- skip Sundays (1 = Sunday)
    ORDER BY d.dt;
  `;

  db.query(sql, [startDate, endDate, employeeId, employeeId], (err, result) => {
    if (err) {
      console.error("attendance query error", err);
      return res.status(500).json(err);
    }
    res.json(result);
  });
});


// ===============================
// 8️⃣ GET EMPLOYEE SUMMARY (Total Work Time)
// ===============================
router.get("/employee-summary/:id", (req, res) => {
  const employeeId = req.params.id;
  const { month, year } = req.query;
  const y = year || new Date().getFullYear();
  const m = month || new Date().getMonth() + 1;
  console.log("GET /attendance/employee-summary/", employeeId, "month", m, "year", y);

  const sql = `
    SELECT
      employee_id,
      employee_name,
      COUNT(DISTINCT DATE(date)) as days_present,
      SEC_TO_TIME(SUM(
        IFNULL(TIME_TO_SEC(TIMEDIFF(logout1, login1)), 0) +
        IFNULL(TIME_TO_SEC(TIMEDIFF(logout2, login2)), 0)
      )) as total_work,
      MIN(date) as first_attendance,
      MAX(date) as last_attendance
    FROM attendance
    WHERE employee_id = ?
    AND YEAR(date) = ?
    AND MONTH(date) = ?
    GROUP BY employee_id, employee_name
  `;

  db.query(sql, [employeeId, y, m], (err, result) => {
    if (err) return res.status(500).json(err);
    const row = result[0] || {};
    const totalWorkDays = countWorkDays(y, m);
    const present = row.days_present || 0;
    row.days_absent = totalWorkDays - present;
    res.json(row);
  });
});

// ===============================
// 9️⃣ GET TIME CLAIM SUMMARY
// ===============================
router.get("/timeclaim/:id", (req, res) => {
  const employeeId = req.params.id;
  const { month, year } = req.query;
  const y = Number(year) || new Date().getFullYear();
  const m = Number(month) || new Date().getMonth() + 1;

  const sql = `
    SELECT
      employee_id,
      employee_name,
      COUNT(DISTINCT DATE(date)) AS days_present
    FROM attendance
    WHERE employee_id = ?
      AND YEAR(date) = ?
      AND MONTH(date) = ?
    GROUP BY employee_id, employee_name
  `;

  db.query(sql, [employeeId, y, m], (err, result) => {
    if (err) return res.status(500).json(err);

    const totalWorkDays = countWorkDays(y, m);
    const daysPresent = result[0]?.days_present || 0;
    const daysAbsent = Math.max(totalWorkDays - daysPresent, 0);
    const paidLeaveTaken = Math.min(daysAbsent, DEFAULT_MONTHLY_PAID_LEAVE);

    res.json({
      employee_id: Number(employeeId),
      employee_name: result[0]?.employee_name || null,
      month: m,
      year: y,
      total_working_days: totalWorkDays,
      days_present: daysPresent,
      days_absent: daysAbsent,
      paid_leave_limit: DEFAULT_MONTHLY_PAID_LEAVE,
      paid_leave_taken: paidLeaveTaken,
      paid_leave_remaining: Math.max(DEFAULT_MONTHLY_PAID_LEAVE - paidLeaveTaken, 0)
    });
  });
});

// ===============================
// 🔟 GET YEARLY TIME CLAIM SUMMARY (PER EMPLOYEE)
// ===============================
router.get("/employee-year-summary/:id", (req, res) => {
  const employeeId = req.params.id;
  const { year } = req.query;
  const y = Number(year) || new Date().getFullYear();

  const sql = `
    SELECT
      employee_id,
      employee_name,
      COUNT(DISTINCT DATE(date)) AS days_present
    FROM attendance
    WHERE employee_id = ?
      AND YEAR(date) = ?
    GROUP BY employee_id, employee_name
  `;

  db.query(sql, [employeeId, y], (err, result) => {
    if (err) return res.status(500).json(err);

    let totalWorkDays = 0;
    for (let month = 1; month <= 12; month++) {
      totalWorkDays += countWorkDays(y, month);
    }

    const daysPresent = result[0]?.days_present || 0;
    const daysAbsent = Math.max(totalWorkDays - daysPresent, 0);
    const paidLeaveTaken = Math.min(daysAbsent, DEFAULT_YEARLY_PAID_LEAVE);

    res.json({
      employee_id: Number(employeeId),
      employee_name: result[0]?.employee_name || null,
      year: y,
      total_working_days: totalWorkDays,
      days_present: daysPresent,
      days_absent: daysAbsent,
      paid_leave_limit: DEFAULT_YEARLY_PAID_LEAVE,
      paid_leave_taken: paidLeaveTaken,
      paid_leave_remaining: Math.max(DEFAULT_YEARLY_PAID_LEAVE - paidLeaveTaken, 0)
    });
  });
});

// ===============================
// 1️⃣1️⃣ GET AVAILABLE ATTENDANCE YEARS FOR EMPLOYEE
// ===============================
router.get("/employee-years/:id", (req, res) => {
  const employeeId = req.params.id;

  const sql = `
    SELECT DISTINCT YEAR(date) AS year
    FROM attendance
    WHERE employee_id = ?
    ORDER BY year DESC
  `;

  db.query(sql, [employeeId], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json((result || []).map((r) => Number(r.year)).filter(Boolean));
  });
});

// ===============================
// 1️⃣2️⃣ GET AVAILABLE ATTENDANCE MONTHS FOR EMPLOYEE
// ===============================
router.get("/employee-months/:id", (req, res) => {
  const employeeId = req.params.id;

  const sql = `
    SELECT DISTINCT
      YEAR(date) AS year,
      MONTH(date) AS month
    FROM attendance
    WHERE employee_id = ?
    ORDER BY year DESC, month DESC
  `;

  db.query(sql, [employeeId], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(
      (result || [])
        .map((row) => ({
          year: Number(row.year),
          month: Number(row.month)
        }))
        .filter((row) => row.year && row.month)
    );
  });
});

module.exports = router;
