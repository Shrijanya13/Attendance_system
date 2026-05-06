const express = require("express");
const cors = require("cors");
const app = express();

console.log("🚀 Starting Server...");

// MIDDLEWARE FIRST
app.use(cors());
app.use(express.json());

// TEST ENDPOINT
app.get("/api/test", (req, res) => {
  res.json({ message: "Server is running" });
});

// ROUTES
const attendanceRoutes = require("./routes/attendance");
const employeeRoutes = require("./routes/employees");
const departmentRoutes = require("./routes/departments");
const designationRoutes = require("./routes/designations");
const dashboardRoutes = require("./routes/dashboard");
const mastersRoutes = require("./routes/masters");
const authRoutes = require("./routes/auth");

app.use("/api/attendance", attendanceRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/designations", designationRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api", mastersRoutes);
app.use("/api/auth", authRoutes);


app.listen(5000, () => {
  console.log("✅ Server running on port 5000");
  console.log("📍 http://localhost:5000");
  console.log("🔗 WebSocket ready for connections");
});
