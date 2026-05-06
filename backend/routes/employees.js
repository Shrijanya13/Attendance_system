const express = require("express");
const router = express.Router();
const db = require("../db");


// GET Employees with Department Name
router.get("/", (req,res)=>{
  console.log("GET /employees called");
  const sql = `
    SELECT e.*, d.name AS department
    FROM employees e
    LEFT JOIN departments d
    ON e.department_id = d.id
  `;

  db.query(sql,(err,result)=>{
    if(err) {
      console.error("Database Error:", err);
      return res.status(500).json({error: err.message});
    }
    console.log("Employees fetched:", result);
    res.json(result);
  });

});


// ADD Employee
router.post("/", (req,res)=>{

  const {
    name,email,mobile,
    department_id,designation
  } = req.body;

  const sql = `
    INSERT INTO employees
    (name,email,mobile,department_id,designation)
    VALUES (?,?,?,?,?)
  `;

  db.query(sql,
    [name,email,mobile,department_id,designation],
    (err,result)=>{
      if(err) throw err;
      res.json({message:"Employee Added"});
    }
  );

});


// UPDATE
router.put("/:id",(req,res)=>{

  const {
    name,email,mobile,
    department_id,designation
  } = req.body;

  const sql = `
    UPDATE employees SET
    name=?,email=?,mobile=?,
    department_id=?,designation=?
    WHERE id=?
  `;

  db.query(sql,
    [
      name,email,mobile,
      department_id,designation,
      req.params.id
    ],
    (err,result)=>{
      if(err) throw err;
      res.json({message:"Updated"});
    }
  );

});


// DELETE
router.delete("/:id",(req,res)=>{

    console.log("DELETE HIT ID:",req.params.id);
  
    db.query(
      "DELETE FROM employees WHERE id=?",
      [req.params.id],
      (err,result)=>{
        if(err){
          console.log(err);
          return res.status(500).json(err);
        }
        res.json({message:"Deleted"});
      }
    );
  });
  

module.exports = router;
