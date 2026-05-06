const express = require("express");
const router = express.Router();
const db = require("../db");


// ===============================
// 📌 DEPARTMENT CRUD
// ===============================

// GET Departments
router.get("/department", (req, res) => {
  db.query(
    "SELECT DISTINCT id, name, description FROM departments",
    (err, result) => {
      if (err) throw err;
      res.json(result);
    }
  );
});

// ADD Department
router.post("/department", (req, res) => {
  const { name, description } = req.body;

  db.query(
    "INSERT INTO departments (name, description) VALUES (?, ?)",
    [name, description],
    (err) => {
      if (err) throw err;
      res.json({ message: "Department Added" });
    }
  );
});

// UPDATE Department
router.put("/department/:id", (req, res) => {
  const { name, description } = req.body;

  db.query(
    "UPDATE departments SET name=?, description=? WHERE id=?",
    [name, description, req.params.id],
    (err) => {
      if (err) throw err;
      res.json({ message: "Department Updated" });
    }
  );
});

// DELETE Department
router.delete("/department/:id", (req, res) => {
  db.query(
    "DELETE FROM departments WHERE id=?",
    [req.params.id],
    (err) => {
      if (err) throw err;
      res.json({ message: "Department Deleted" });
    }
  );
});


// ===============================
// 📌 SECTION CRUD
// ===============================

// GET Sections
router.get("/section", (req, res) => {
  const sql = `
    SELECT s.*, d.name AS department
    FROM sections s
    LEFT JOIN departments d
    ON s.department_id = d.id
  `;

  db.query(sql, (err, result) => {
    if (err) throw err;
    res.json(result);
  });
});


// ADD Section
router.post("/section", (req, res) => {
  const { name, description, department_id } = req.body;

  db.query(
    "INSERT INTO sections (name, description, department_id) VALUES (?, ?, ?)",
    [name, description, department_id],
    (err) => {
      if (err) throw err;
      res.json({ message: "Section Added" });
    }
  );
});


// UPDATE Section
router.put("/section/:id", (req, res) => {
  const { name, description, department_id } = req.body;

  db.query(
    "UPDATE sections SET name=?, description=?, department_id=? WHERE id=?",
    [name, description, department_id, req.params.id],
    (err) => {
      if (err) throw err;
      res.json({ message: "Section Updated" });
    }
  );
});


// DELETE Section
router.delete("/section/:id", (req, res) => {
  db.query(
    "DELETE FROM sections WHERE id=?",
    [req.params.id],
    (err) => {
      if (err) throw err;
      res.json({ message: "Section Deleted" });
    }
  );
});

module.exports = router;
