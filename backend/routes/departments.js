const express = require("express");
const router = express.Router();
const db = require("../db");


// GET all departments
router.get("/", (req,res)=>{
  console.log("GET /departments called");
  db.query("SELECT * FROM departments",(err,result)=>{
    if(err) {
      console.error("Database Error:", err);
      return res.status(500).json({error: err.message});
    }
    console.log("Departments fetched:", result);
    res.json(result);
  });
});


// ADD department
router.post("/", (req,res)=>{
  const {name,description} = req.body;

  db.query(
    "INSERT INTO departments (name,description) VALUES (?,?)",
    [name,description],
    (err,result)=>{
      if(err) throw err;
      res.json({message:"Department Added"});
    }
  );
});


// UPDATE department
router.put("/:id",(req,res)=>{
  const {name,description} = req.body;

  db.query(
    "UPDATE departments SET name=?,description=? WHERE id=?",
    [name,description,req.params.id],
    (err,result)=>{
      if(err) throw err;
      res.json({message:"Updated"});
    }
  );
});


// DELETE department
router.delete("/:id",(req,res)=>{
    console.log("DELETE HIT:", req.params.id);
  
    db.query(
      "DELETE FROM departments WHERE id=?",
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
