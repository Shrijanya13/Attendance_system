import React, { useEffect, useState } from "react";
import axios from "axios";
import "../styles/report.css";

export default function Report() {
  const [reportData, setReportData] = useState([]);
  const [month, setMonth] = useState(10);
  const [year, setYear] = useState(2025);

  useEffect(() => {
    loadReport();
  }, [month, year]);

  const loadReport = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/attendance/report/daily",
        { params: { month, year } }
      );
      setReportData(res.data);
    } catch (err) {
      console.log("Report Error:", err);
    }
  };

  return (
    <div className="report-page">

      {/* HEADER */}
      <div className="report-header">
        <h2>Attendance Report - Daily Summary</h2>

        <div className="date-controls">
          <select value={month} onChange={(e) => setMonth(parseInt(e.target.value))}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(m => (
              <option key={m} value={m}>{new Date(2025, m-1).toLocaleString('default', { month: 'long' })}</option>
            ))}
          </select>
          <select value={year} onChange={(e) => setYear(parseInt(e.target.value))}>
            {[2024, 2025, 2026].map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
      </div>

      {/* DAILY REPORT TABLE */}
      <table className="report-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Present</th>
            <th>Absent</th>
            <th>Total Employees</th>
            <th>Present %</th>
          </tr>
        </thead>
        <tbody>
          {reportData.length === 0 && (
            <tr>
              <td colSpan="5" style={{ textAlign: 'center' }}>No attendance data available</td>
            </tr>
          )}
          {reportData.map((d, i) => {
            const presentPercent = d.total_employees > 0 
              ? ((d.present_count / d.total_employees) * 100).toFixed(1)
              : 0;
            return (
              <tr key={i}>
                <td>{new Date(d.report_date).toLocaleDateString('en-IN')}</td>
                <td className="present">{d.present_count}</td>
                <td className="absent">{d.absent_count}</td>
                <td>{d.total_employees}</td>
                <td>{presentPercent}%</td>
              </tr>
            );
          })}
        </tbody>
      </table>

    </div>
  );
}