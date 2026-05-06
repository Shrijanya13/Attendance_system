import React, { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import axios from "axios";
import "../styles/attendance.css";

export default function Attendance() {
  const { selectedEmployee } = useOutletContext() || {};
  const [data, setData] = useState([]);
  const [summary, setSummary] = useState({});
  const [yearOptions, setYearOptions] = useState([]);
  // start with current month/year so first click shows something
  const now = new Date();
  const currentYear = now.getFullYear();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(currentYear);
  const [loading, setLoading] = useState(false);

  // ============================
  // LOAD EMPLOYEE-SPECIFIC ATTENDANCE
  // ============================
  const loadEmployeeAttendance = React.useCallback(async () => {
    if (!selectedEmployee?.id) return;
    console.log("fetching attendance for", selectedEmployee.id, month, year);
    setLoading(true);
    try {
      const res = await axios.get(
        `http://localhost:5000/api/attendance/employee/${selectedEmployee.id}`,
        { params: { month, year } }
      );
      console.log("attendance response", res.data);
      setData(res.data);
    } catch (err) {
      console.log("Attendance fetch error:", err);
      setData([]);
    } finally {
      setLoading(false);
    }
  }, [selectedEmployee?.id, month, year]);

  // ============================
  // LOAD EMPLOYEE SUMMARY
  // ============================
  const loadEmployeeSummary = React.useCallback(async () => {
    if (!selectedEmployee?.id) return;
    try {
      const res = await axios.get(
        `http://localhost:5000/api/attendance/employee-summary/${selectedEmployee.id}`,
        { params: { month, year } }
      );
      console.log("summary response", res.data);
      setSummary(res.data);
    } catch (err) {
      console.log("Summary fetch error:", err);
      setSummary({});
    }
  }, [selectedEmployee?.id, month, year]);

  useEffect(() => {
    const loadAvailableYears = async () => {
      if (!selectedEmployee?.id) {
        setYearOptions([]);
        return;
      }

      try {
        const res = await axios.get(
          `http://localhost:5000/api/attendance/employee-years/${selectedEmployee.id}`
        );

        const years = Array.isArray(res.data) ? res.data : [];
        const mergedYears = Array.from(new Set([currentYear, ...years])).sort((a, b) => b - a);
        setYearOptions(mergedYears);

        if (mergedYears.length && !mergedYears.includes(year)) {
          setYear(mergedYears[0]);
        }
      } catch (err) {
        console.log("Available years fetch error:", err);
        setYearOptions([currentYear]);
      }
    };

    loadAvailableYears();
  }, [selectedEmployee?.id, currentYear, year]);

  // Load when employee or month changes
  useEffect(() => {
    loadEmployeeAttendance();
    loadEmployeeSummary();
  }, [loadEmployeeAttendance, loadEmployeeSummary]);




  return (
    <div className="attendance-page">

      {/* HEADER */}
      <div className="attendance-header">
        <div>
          <h3>{selectedEmployee ? selectedEmployee.name : "Select an Employee"}</h3>
          <p style={{ color: "#666", fontSize: "14px", margin: "5px 0 0 0" }}>
            {selectedEmployee ? "Monthly attendance report" : "Click on an employee from the sidebar"}
          </p>
        </div>

        {selectedEmployee && (
          <div className="date-controls">
            <select value={month} onChange={(e) => setMonth(parseInt(e.target.value))}>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(m => (
                <option key={m} value={m}>{new Date(2025, m-1).toLocaleString('default', { month: 'long' })}</option>
              ))}
            </select>
            <select value={year} onChange={(e) => setYear(parseInt(e.target.value, 10))}>
              {(yearOptions.length ? yearOptions : [currentYear]).map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {selectedEmployee && (
        <>
          {/* SUMMARY CARDS */}
          <div className="summary-cards">

            <div className="card">
              <p>Total Working Hours</p>
              <h2>{summary.total_work || "00:00:00"}</h2>
            </div>

            <div className="card">
              <p>Days Present</p>
              <h2 style={{ color: "#28a745" }}>{summary.days_present || 0}</h2>
            </div>

            <div className="card">
              <p>Days Absent</p>
              <h2 style={{ color: "#dc2626" }}>{summary.days_absent != null ? summary.days_absent : "-"}</h2>
            </div>

            <div className="card">
              <p>First Attendance</p>
              <h2 style={{ fontSize: "18px" }}>
                {summary.first_attendance ? new Date(summary.first_attendance).toLocaleDateString('en-IN') : "N/A"}
              </h2>
            </div>

            <div className="card">
              <p>Last Attendance</p>
              <h2 style={{ fontSize: "18px" }}>
                {summary.last_attendance ? new Date(summary.last_attendance).toLocaleDateString('en-IN') : "N/A"}
              </h2>
            </div>

          </div>

          {/* ATTENDANCE TABLE */}
          {loading ? (
            <div style={{ padding: "20px", textAlign: "center" }}>Loading...</div>
          ) : (
            <table className="attendance-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Login 1</th>
                  <th>Logout 1</th>
                  <th>Login 2</th>
                  <th>Logout 2</th>
                  <th>Work Hours</th>
                </tr>
              </thead>

              <tbody>
                {data.length === 0 && (
                  <tr>
                    <td colSpan="7" style={{ textAlign: "center", padding: "20px" }}>No attendance records found</td>
                  </tr>
                )}

                {data.map((d, i) => (
                  <tr key={i}>
                    <td>{new Date(d.date).toLocaleDateString('en-IN')}</td>
                    <td>
                      <span className={`badge ${d.status}`}>
                        {d.status}
                      </span>
                    </td>
                    <td>{d.login1 || "-"}</td>
                    <td>{d.logout1 || "-"}</td>
                    <td>{d.login2 || "-"}</td>
                    <td>{d.logout2 || "-"}</td>
                    <td><strong>{d.work_hours || "00:00:00"}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}

    </div>
  );
}
