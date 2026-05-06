import React, { useEffect, useState } from "react";
import axios from "axios";
import "../styles/analysis.css";

export default function Analysis() {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalysis();
  }, []);

  const loadAnalysis = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/attendance/analysis/summary"
      );
      setAnalysis(res.data);
      setLoading(false);
    } catch (err) {
      console.error("Analysis load error:", err); 
      setLoading(false);
    }
  };

  if (loading) return <div className="analysis-page"><p>Loading analysis...</p></div>;
  if (!analysis) return <div className="analysis-page"><p>No data available</p></div>;

  return (
    <div className="analysis-page">
      {/* HEADER */}
      <div className="analysis-header">
        <h1>Attendance Analysis Report</h1>
      </div>

      {/* SUMMARY CARDS */}
      <div className="summary-cards">
        <div className="card">
          <h3>Total Employees</h3>
          <h2>{analysis.summary.totalEmployees}</h2>
        </div>
        <div className="card">
          <h3>Employees Present</h3>
          <h2 style={{ color: "#28a745" }}>{analysis.summary.employeesWithAttendance}</h2>
        </div>
        <div className="card">
          <h3>Employees Absent</h3>
          <h2 style={{ color: "#dc3545" }}>{analysis.summary.employeesAbsent}</h2>
        </div>
        <div className="card">
          <h3>Attendance Rate</h3>
          <h2 style={{ color: "#2d5be3" }}>{analysis.summary.attendanceRate}%</h2>
        </div>
      </div>

      {/* DEPARTMENT WISE ANALYSIS */}
      <div className="section">
        <h2>Department-wise Breakdown</h2>
        <table className="data-table">
          <thead>
            <tr>
              <th>Department</th>
              <th>Total Employees</th>
              <th>Employees Attended</th>
              <th>Attendance Records</th>
              <th>Attendance %</th>
            </tr>
          </thead>
          <tbody>
            {analysis.departmentWise.map((dept, idx) => {
              const attendanceRate = dept.total_dept_employees > 0 
                ? ((dept.employees_attended / dept.total_dept_employees) * 100).toFixed(1)
                : 0;
              return (
                <tr key={idx}>
                  <td>{dept.department || "N/A"}</td>
                  <td>{dept.total_dept_employees}</td>
                  <td>{dept.employees_attended || 0}</td>
                  <td>{dept.attendance_records || 0}</td>
                  <td>{attendanceRate}%</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* EMPLOYEE WISE ANALYSIS */}
      <div className="section">
        <h2>Top Employees by Attendance</h2>
        <table className="data-table">
          <thead>
            <tr>
              <th>Employee Name</th>
              <th>Department</th>
              <th>Days Present</th>
              <th>Total Sessions</th>
              <th>First Attendance</th>
              <th>Last Attendance</th>
            </tr>
          </thead>
          <tbody>
            {analysis.employeeWise.map((emp, idx) => (
              <tr key={idx}>
                <td className="employee-name">{emp.employee_name}</td>
                <td>{emp.department || "N/A"}</td>
                <td className="days-present">{emp.days_present}</td>
                <td>{emp.total_sessions}</td>
                <td>{new Date(emp.first_attendance).toLocaleDateString('en-IN')}</td>
                <td>{new Date(emp.last_attendance).toLocaleDateString('en-IN')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* LAST 30 DAYS TREND */}
      <div className="section">
        <h2>Attendance Trend (Last 30 Days)</h2>
        <table className="data-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Present</th>
              <th>Absent</th>
              <th>Attendance %</th>
            </tr>
          </thead>
          <tbody>
            {analysis.last30Days.map((day, idx) => {
              const total = day.present_count + day.absent_count;
              const rate = total > 0 ? ((day.present_count / total) * 100).toFixed(1) : 0;
              return (
                <tr key={idx}>
                  <td>{new Date(day.attendance_date).toLocaleDateString('en-IN')}</td>
                  <td className="present">{day.present_count}</td>
                  <td className="absent">{day.absent_count}</td>
                  <td>{rate}%</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

    </div>
  );
}
