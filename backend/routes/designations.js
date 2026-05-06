const express = require("express");
const router = express.Router();
const db = require("../db");


// GET all
router.get("/", (req,res)=>{
  console.log("GET /designations called");
  db.query(
    "SELECT * FROM designations",
    (err,result)=>{
      if(err) {
        console.error("Database Error:", err);
        return res.status(500).json({error: err.message});
      }
      console.log("Designations fetched:", result);
      res.json(result);
    }
  );
});


// ADD
router.post("/", (req,res)=>{
  const { title, description } = req.body;

  db.query(
    "INSERT INTO designations (title,description) VALUES (?,?)",
    [title,description],
    (err,result)=>{
      if(err) throw err;
      res.json({message:"Added"});
    }
  );
});


// UPDATE
router.put("/:id",(req,res)=>{
  const { title, description } = req.body;

  db.query(
    "UPDATE designations SET title=?,description=? WHERE id=?",
    [title,description,req.params.id],
    (err,result)=>{
      if(err) throw err;
      res.json({message:"Updated"});
    }
  );
});


// DELETE
router.delete("/:id",(req,res)=>{
  db.query(
    "DELETE FROM designations WHERE id=?",
    [req.params.id],
    (err,result)=>{
      if(err) throw err;
      res.json({message:"Deleted"});
    }
  );
});

module.exports = router;
