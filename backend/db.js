const mysql = require("mysql2");

const db = mysql.createConnection({
  host:"localhost",
  port:3306,
  user:"root",
  password:"",
  database:"attendance_system"
});

db.connect(err=>{
  if(err) {
    console.log("❌ MySQL Connection Error:", err.code, "-", err.message);
    if(err.code === "ER_BAD_DB_ERROR") {
      console.log("⚠️  Database 'attendance_system' not found. Please run the database.sql file in phpMyAdmin");
    }
    if(err.code === "PROTOCOL_CONNECTION_LOST") {
      console.log("⚠️  MySQL server is not running. Please start XAMPP MySQL");
    }
    // Don't throw - let the app run anyway
  } else {
    console.log("✅ MySQL Connected");
  }
});

// Handle connection errors after initial connection
db.on('error', (err) => {
  console.error('❌ Database Error:', err);
  if(err.code === 'PROTOCOL_CONNECTION_LOST') {
    console.log('Connection lost, attempting to reconnect...');
  }
  if(err.code === 'ER_CON_COUNT_ERROR') {
    console.log('Database has too many connections.');
  }
  if(err.code === 'ECONNREFUSED') {
    console.log('Database connection was refused.');
  }
});

module.exports = db;
