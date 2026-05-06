import React, { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import axios from "axios";
import "../styles/attendance.css";

function TimeClaim() {
  const { selectedEmployee } = useOutletContext() || {};
  const now = new Date();
  const currentYear = now.getFullYear();

  const [year, setYear] = useState(currentYear);
  const [yearOptions, setYearOptions] = useState([currentYear]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(""); 
  const [summary, setSummary] = useState({
    days_present: 0,
    days_absent: 0,
    paid_leave_taken: 0,
    paid_leave_remaining: 0,
    paid_leave_limit: 0
  });
  const loadTimeClaimSummary = React.useCallback(async () => {
    if (!selectedEmployee?.id) return;

    setLoading(true);
    setError("");
    try {
      const monthRequests = Array.from({ length: 12 }, (_, i) =>
        axios.get(
          `http://localhost:5000/api/attendance/employee-summary/${selectedEmployee.id}`,
          { params: { month: i + 1, year } }
        )
      );

      const monthResponses = await Promise.all(monthRequests);

      const totals = monthResponses.reduce(
        (acc, res) => {
          const row = res.data || {};
          acc.days_present += Number(row.days_present || 0);
          acc.days_absent += Number(row.days_absent || 0);
          return acc;
        },
        { days_present: 0, days_absent: 0 }
      );

      const yearlyLeaveLimit = 12;
      const paidLeaveTaken = Math.min(totals.days_absent, yearlyLeaveLimit);

      setSummary({
        days_present: totals.days_present,
        days_absent: totals.days_absent,
        paid_leave_taken: paidLeaveTaken,
        paid_leave_remaining: Math.max(yearlyLeaveLimit - paidLeaveTaken, 0),
        paid_leave_limit: yearlyLeaveLimit
      });
    } catch (err) {
      console.log("Time claim summary fetch error:", err);
      setError("Unable to load yearly summary. Please check backend API is running.");
      setSummary({
        days_present: 0,
        days_absent: 0,
        paid_leave_taken: 0,
        paid_leave_remaining: 0,
        paid_leave_limit: 0
      });
    } finally {
      setLoading(false);
    }
  }, [selectedEmployee?.id, year]);

  useEffect(() => {
    const loadAvailableYears = async () => {
      if (!selectedEmployee?.id) return;

      try {
        const res = await axios.get(
          `http://localhost:5000/api/attendance/employee-years/${selectedEmployee.id}`
        );

        const yearsFromApi = Array.isArray(res.data) ? res.data : [];
        const mergedYears = Array.from(new Set([currentYear, ...yearsFromApi])).sort(
          (a, b) => b - a
        );

        setYearOptions(mergedYears.length ? mergedYears : [currentYear]);

        // Auto-select latest year where this employee has attendance data
        if (yearsFromApi.length > 0) {
          setYear(yearsFromApi[0]);
        } else {
          setYear(currentYear);
        }
      } catch {
        setYearOptions([currentYear]);
        setYear(currentYear);
      }
    };

    loadAvailableYears();
  }, [selectedEmployee?.id, currentYear]);

  useEffect(() => {
    loadTimeClaimSummary();
  }, [loadTimeClaimSummary]);

  return (
    <div className="attendance-page">
      <div className="attendance-header">
        <div>
          <h3>{selectedEmployee ? selectedEmployee.name : "Select an Employee"}</h3>
          <p style={{ color: "#666", fontSize: "14px", margin: "5px 0 0 0" }}>
            {selectedEmployee
              ? "Employee Time Claim Summary"
              : "Click on an employee from the sidebar"}
          </p>
        </div>

        {selectedEmployee && (
          <div className="date-controls">
            <select value={year} onChange={(e) => setYear(parseInt(e.target.value, 10))}>
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {selectedEmployee && (
        <>
          {error && (
            <div style={{ marginBottom: "12px", color: "#dc2626" }}>{error}</div>
          )}
          {loading ? (
            <div style={{ padding: "20px", textAlign: "center" }}>Loading...</div>
          ) : (
            <div className="summary-cards">
              <div className="card">
                <p>Total Present Days</p>
                <h2 style={{ color: "#28a745" }}>{summary.days_present || 0}</h2>
              </div>

              <div className="card">
                <p>Total Absent Days</p>
                <h2 style={{ color: "#dc2626" }}>{summary.days_absent || 0}</h2>
              </div>

              <div className="card">
                <p>Paid Leave Taken</p>
                <h2>{summary.paid_leave_taken || 0}</h2>
              </div>

              <div className="card">
                <p>Paid Leave Remaining</p>
                <h2>{summary.paid_leave_remaining || 0}</h2>
                <small style={{ color: "#666" }}>
                  Yearly limit: {summary.paid_leave_limit || 12}
                </small>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default TimeClaim;
