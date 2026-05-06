const crypto = require("crypto");
const router = require("express").Router();
const db = require("../db");
const EMPLOYEE_SHARED_PASSWORD = "admin123";

const hashPassword = (value) =>
  crypto.createHash("sha256").update(String(value || "")).digest("hex");

const normalizeName = (value) => String(value || "").trim();
const normalizePassword = (value) => String(value || "").trim();

const findEmployeeByName = (name, callback) => {
  const sql = `
    SELECT id, name
    FROM employees
    WHERE LOWER(TRIM(name)) = LOWER(TRIM(?))
    LIMIT 1
  `;

  db.query(sql, [name], (err, rows) => {
    if (err) {
      callback(err);
      return;
    }

    if (rows?.length) {
      callback(null, rows[0]);
      return;
    }

    const attendanceSql = `
      SELECT
        employee_id AS id,
        employee_name AS name
      FROM attendance
      WHERE LOWER(TRIM(employee_name)) = LOWER(TRIM(?))
        AND employee_id IS NOT NULL
      ORDER BY date DESC
      LIMIT 1
    `;

    db.query(attendanceSql, [name], (attendanceErr, attendanceRows) => {
      if (attendanceErr) {
        callback(attendanceErr);
        return;
      }

      callback(null, attendanceRows?.[0] || null);
    });
  });
};

const syncEmployeeAccounts = () => {
  const employeePasswordHash = hashPassword(EMPLOYEE_SHARED_PASSWORD);

  const updateSql = `
    UPDATE auth_users
    SET password_hash = ?
    WHERE role = 'employee'
  `;

  db.query(updateSql, [employeePasswordHash], (updateErr) => {
    if (updateErr) {
      console.error("Employee auth sync update error:", updateErr);
      return;
    }

    const insertSql = `
      INSERT INTO auth_users (name, password_hash, role, employee_id)
      SELECT e.name, ?, 'employee', e.id
      FROM employees e
      LEFT JOIN auth_users au
        ON au.employee_id = e.id OR LOWER(au.name) = LOWER(e.name)
      WHERE au.id IS NULL
    `;

    db.query(insertSql, [employeePasswordHash], (insertErr) => {
      if (insertErr) {
        console.error("Employee auth sync insert error:", insertErr);
      }
    });
  });
};

const sendEmployeeLoginResponse = (res, employeeId) => {
  const sql = `
    SELECT
      e.id AS employee_id,
      e.name AS employee_name,
      au.id,
      au.name,
      au.role
    FROM employees e
    LEFT JOIN auth_users au ON au.employee_id = e.id
    WHERE e.id = ?
    LIMIT 1
  `;

  db.query(sql, [employeeId], (err, rows) => {
    if (err) {
      return res.status(500).json({ message: "Login failed", error: err.message });
    }

    const user = rows?.[0];
    if (!user) {
      return res.status(404).json({ message: "Employee account not found" });
    }

    res.json({
      message: "Login successful",
      user: {
        id: user.id || user.employee_id,
        name: user.name || user.employee_name,
        role: user.role || "employee",
        employee_id: user.employee_id,
        employee_name: user.employee_name
      }
    });
  });
};

const ensureAuthTables = () => {
  const createTableSql = `
    CREATE TABLE IF NOT EXISTS auth_users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL UNIQUE,
      password_hash VARCHAR(64) NOT NULL,
      role ENUM('admin', 'employee') NOT NULL DEFAULT 'employee',
      employee_id INT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_auth_employee
        FOREIGN KEY (employee_id) REFERENCES employees(id)
        ON DELETE SET NULL
    )
  `;

  db.query(createTableSql, (createErr) => {
    if (createErr) {
      console.error("Auth table create error:", createErr);
      return;
    }

    const adminName = "admin";
    const adminPasswordHash = hashPassword("admin123");
    const adminSql = `
      INSERT INTO auth_users (name, password_hash, role)
      SELECT ?, ?, 'admin'
      WHERE NOT EXISTS (
        SELECT 1 FROM auth_users WHERE role = 'admin' AND name = ?
      )
    `;

    db.query(adminSql, [adminName, adminPasswordHash, adminName], (adminErr) => {
      if (adminErr) {
        console.error("Default admin create error:", adminErr);
        return;
      }

      syncEmployeeAccounts();
    });
  });
};

ensureAuthTables();

router.post("/login", (req, res) => {
  const rawName = req.body?.name;
  const rawPassword = req.body?.password;
  const name = normalizeName(rawName);
  const password = normalizePassword(rawPassword);

  if (!name || !password) {
    return res.status(400).json({ message: "Name and password are required" });
  }

  // Safety fallback: always allow default admin credentials.
  // This prevents lockout if auth table seed did not run yet.
  if (name === "admin" && password === "admin123") {
    const adminUpsertSql = `
      INSERT INTO auth_users (name, password_hash, role)
      VALUES (?, ?, 'admin')
      ON DUPLICATE KEY UPDATE
        password_hash = VALUES(password_hash),
        role = 'admin'
    `;

    db.query(adminUpsertSql, [name, hashPassword(password)], () => {
      return res.json({
        message: "Login successful",
        user: {
          id: 0,
          name: "admin",
          role: "admin",
          employee_id: null,
          employee_name: "admin"
        }
      });
    });
    return;
  }

  // Existing employees should always be able to log in with the shared password,
  // even if auth_users is missing stale rows or was not synced yet.
  if (password === EMPLOYEE_SHARED_PASSWORD) {
    return findEmployeeByName(name, (employeeErr, employee) => {
      if (employeeErr) {
        return res.status(500).json({ message: "Login failed", error: employeeErr.message });
      }

      if (!employee) {
        return res.status(401).json({ message: "Invalid name or password" });
      }

      const upsertSql = `
        INSERT INTO auth_users (name, password_hash, role, employee_id)
        VALUES (?, ?, 'employee', ?)
        ON DUPLICATE KEY UPDATE
          password_hash = VALUES(password_hash),
          role = 'employee',
          employee_id = VALUES(employee_id)
      `;

      db.query(
        upsertSql,
        [employee.name, hashPassword(EMPLOYEE_SHARED_PASSWORD), employee.id],
        (upsertErr) => {
          if (upsertErr) {
            return res.status(500).json({ message: "Login failed", error: upsertErr.message });
          }

          sendEmployeeLoginResponse(res, employee.id);
        }
      );
    });
  }

  const sql = `
    SELECT
      au.id,
      au.name,
      au.role,
      au.employee_id,
      e.name AS employee_name
    FROM auth_users au
    LEFT JOIN employees e ON e.id = au.employee_id
    WHERE LOWER(TRIM(au.name)) = LOWER(TRIM(?)) AND au.password_hash = ?
    LIMIT 1
  `;

  db.query(sql, [name, hashPassword(password)], (err, rows) => {
    if (err) return res.status(500).json({ message: "Login failed", error: err.message });
    if (rows && rows.length > 0) {
      const user = rows[0];
      return res.json({
        message: "Login successful",
        user: {
          id: user.id,
          name: user.name,
          role: user.role,
          employee_id: user.employee_id,
          employee_name: user.employee_name || user.name
        }
      });
    }

    return res.status(401).json({ message: "Invalid name or password" });
  });
});

router.post("/register-employee", (req, res) => {
  const {
    name,
    email,
    mobile,
    department_id,
    designation
  } = req.body;

  if (!name || !department_id) {
    return res.status(400).json({
      message: "Name and department are required"
    });
  }

  db.beginTransaction((txErr) => {
    if (txErr) return res.status(500).json({ message: "Transaction failed", error: txErr.message });

    const insertEmployeeSql = `
      INSERT INTO employees (name, email, mobile, department_id, designation)
      VALUES (?, ?, ?, ?, ?)
    `;

    db.query(
      insertEmployeeSql,
      [name, email || null, mobile || null, department_id, designation || null],
      (empErr, empResult) => {
        if (empErr) {
          return db.rollback(() =>
            res.status(500).json({ message: "Employee create failed", error: empErr.message })
          );
        }

        const employeeId = empResult.insertId;
        const insertUserSql = `
          INSERT INTO auth_users (name, password_hash, role, employee_id)
          VALUES (?, ?, 'employee', ?)
        `;

        db.query(
          insertUserSql,
          [normalizeName(name), hashPassword(EMPLOYEE_SHARED_PASSWORD), employeeId],
          (userErr) => {
          if (userErr) {
            return db.rollback(() =>
              res.status(400).json({
                message: "User create failed. Name may already exist.",
                error: userErr.message
              })
            );
          }

          db.commit((commitErr) => {
            if (commitErr) {
              return db.rollback(() =>
                res.status(500).json({ message: "Commit failed", error: commitErr.message })
              );
            }

            res.status(201).json({
              message: `Employee registered successfully. Default password is ${EMPLOYEE_SHARED_PASSWORD}.`,
              employee_id: employeeId
            });
          });
        }
        );
      }
    );
  });
});

module.exports = router;
