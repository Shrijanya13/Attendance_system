const router = require("express").Router();
const db = require("../db");

router.get("/", (req, res) => {
  db.query(
    `SELECT s.*, d.name as department
     FROM sections s
     JOIN departments d ON s.department_id=d.id`,
    (err, result) => res.json(result)
  );
});

module.exports = router;
