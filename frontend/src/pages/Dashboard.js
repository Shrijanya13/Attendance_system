import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import axios from "axios";
import "../styles/dashboard.css";
import { getAuthUser } from "../utils/auth";

import {
  Bar,
  Line
} from "react-chartjs-2";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
);

function toISODate(value) {
  if (!value) return "";

  if (typeof value === "string") {
    const match = value.match(/^(\d{4}-\d{2}-\d{2})/);
    if (match) return match[1];
  }

  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

function formatDateForUI(isoDate) {
  if (!isoDate) return "";
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-IN");
}

const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

function formatMonthLabel(month, year) {
  if (!month || !year) return "";
  return `${monthNames[month - 1]} ${year}`;
}

export default function Dashboard() {
  const authUser = getAuthUser();
  const isAdmin = authUser?.role === "admin";
  const { selectedEmployee } = useOutletContext() || {};
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  const [month, setMonth] = useState(currentMonth);
  const [year, setYear] = useState(currentYear);

  const [workData, setWorkData] = useState([]);
  const [trendData, setTrendData] = useState([]);
  const [availableMonths, setAvailableMonths] = useState([]);

  const [employeeMonths, setEmployeeMonths] = useState([]);
  const [employeeSummary, setEmployeeSummary] = useState({});
  const [employeeLoading, setEmployeeLoading] = useState(false);

  useEffect(() => {
    if (!isAdmin) return;

    axios.get("http://localhost:5000/api/dashboard/available-months")
      .then((res) => {
        const rows = res.data || [];
        setAvailableMonths(rows);
        if (rows.length > 0) {
          setYear(Number(rows[0].year));
          setMonth(Number(rows[0].month));
        }
      })
      .catch((err) => console.log("Error fetching available months", err));
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin) return;

    axios.get("http://localhost:5000/api/dashboard/attendance-trend")
      .then((res) => setTrendData(res.data || []))
      .catch((err) => console.log("Error fetching attendance trend", err));
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin) return;

    axios.get("http://localhost:5000/api/dashboard/work-hours-monthly", {
      params: { month, year }
    }).then((res) => setWorkData(res.data || []))
      .catch((err) => console.log("Error fetching work hours", err));
  }, [isAdmin, month, year]);

  useEffect(() => {
    if (isAdmin || !selectedEmployee?.id) return;

    axios.get(`http://localhost:5000/api/attendance/employee-months/${selectedEmployee.id}`)
      .then((res) => {
        const rows = Array.isArray(res.data) ? res.data : [];
        setEmployeeMonths(rows);

        if (rows.length > 0) {
          setYear(Number(rows[0].year));
          setMonth(Number(rows[0].month));
        } else {
          setYear(currentYear);
          setMonth(currentMonth);
        }
      })
      .catch((err) => {
        console.log("Error fetching employee months", err);
        setEmployeeMonths([]);
      });
  }, [isAdmin, selectedEmployee?.id, currentMonth, currentYear]);

  useEffect(() => {
    if (isAdmin || !selectedEmployee?.id) return;

    setEmployeeLoading(true);
    axios.get(`http://localhost:5000/api/attendance/employee-summary/${selectedEmployee.id}`, {
      params: { month, year }
    })
      .then((res) => setEmployeeSummary(res.data || {}))
      .catch((err) => {
        console.log("Error fetching employee summary", err);
        setEmployeeSummary({});
      })
      .finally(() => setEmployeeLoading(false));
  }, [isAdmin, selectedEmployee?.id, month, year]);

  const workChart = {
    labels: workData.map((d) => d.name),
    datasets: [
      {
        label: "Work Hours",
        data: workData.map((d) => d.hours),
        backgroundColor: "#2d5bff"
      }
    ]
  };

  const trendChart = {
    labels: trendData.map((d) => formatDateForUI(toISODate(d.date))),
    datasets: [
      {
        label: "Attendance",
        data: trendData.map((d) => d.present),
        borderColor: "#00c49f",
        fill: false,
        tension: 0.3
      }
    ]
  };

  const yearOptions = Array.from(
    new Set(availableMonths.map((d) => Number(d.year)).filter(Boolean))
  ).sort((a, b) => b - a);

  const monthOptionsForYear = availableMonths
    .filter((d) => Number(d.year) === Number(year))
    .map((d) => Number(d.month))
    .sort((a, b) => a - b);

  useEffect(() => {
    if (!isAdmin || !monthOptionsForYear.length) return;
    if (!monthOptionsForYear.includes(Number(month))) {
      setMonth(monthOptionsForYear[0]);
    }
  }, [isAdmin, year, month, monthOptionsForYear]);

  const employeeYearOptions = Array.from(
    new Set(employeeMonths.map((row) => Number(row.year)).filter(Boolean))
  ).sort((a, b) => b - a);

  const employeeMonthOptions = (() => {
    const monthsForYear = employeeMonths
      .filter((row) => Number(row.year) === Number(year))
      .map((row) => Number(row.month))
      .sort((a, b) => a - b);

    return monthsForYear.length
      ? monthsForYear
      : [currentMonth];
  })();

  useEffect(() => {
    if (isAdmin || !employeeMonthOptions.length) return;
    if (!employeeMonthOptions.includes(Number(month))) {
      setMonth(employeeMonthOptions[employeeMonthOptions.length - 1]);
    }
  }, [isAdmin, month, employeeMonthOptions]);

  if (!isAdmin) {
    return (
      <div className="container dashboard-page">
        <h2 className="dashboard-title">My Dashboard</h2>

        <div className="card dashboard-filter-card">
          <h3 className="dashboard-card-title">Select Month</h3>
          <div className="dashboard-filter-row">
            <select
              className="dashboard-select"
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
            >
              {employeeMonthOptions.map((m) => (
                <option key={m} value={m}>{monthNames[m - 1]}</option>
              ))}
            </select>
            <select
              className="dashboard-select dashboard-select-year"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
            >
              {(employeeYearOptions.length ? employeeYearOptions : [currentYear]).map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="summary-cards">
          <div className="card">
            <p>Selected Month</p>
            <h2 style={{ fontSize: "22px" }}>{formatMonthLabel(month, year)}</h2>
          </div>
          <div className="card">
            <p>Total Working Hours</p>
            <h2>{employeeLoading ? "Loading..." : employeeSummary.total_work || "00:00:00"}</h2>
          </div>
          <div className="card">
            <p>Days Present</p>
            <h2 style={{ color: "#28a745" }}>{employeeLoading ? "..." : employeeSummary.days_present || 0}</h2>
          </div>
          <div className="card">
            <p>Days Absent</p>
            <h2 style={{ color: "#dc2626" }}>
              {employeeLoading ? "..." : employeeSummary.days_absent != null ? employeeSummary.days_absent : 0}
            </h2>
          </div>
        </div>

        <div className="card dashboard-chart-card">
          <h3 className="dashboard-card-title">Attendance Months</h3>
          {employeeMonths.length === 0 ? (
            <p className="dashboard-empty-state">No attendance records are available for this employee yet.</p>
          ) : (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
              {employeeMonths.map((row) => {
                const isSelected = Number(row.month) === Number(month) && Number(row.year) === Number(year);
                return (
                  <button
                    key={`${row.year}-${row.month}`}
                    type="button"
                    onClick={() => {
                      setYear(Number(row.year));
                      setMonth(Number(row.month));
                    }}
                    style={{
                      border: "1px solid #d0d5dd",
                      background: isSelected ? "#2d5bff" : "#fff",
                      color: isSelected ? "#fff" : "#101828",
                      borderRadius: "999px",
                      padding: "8px 14px",
                      cursor: "pointer",
                      fontWeight: 600
                    }}
                  >
                    {formatMonthLabel(Number(row.month), Number(row.year))}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="container dashboard-page">
      <h2 className="dashboard-title">Dashboard</h2>

      <div className="card dashboard-filter-card">
        <h3 className="dashboard-card-title">Select Month</h3>
        <div className="dashboard-filter-row">
          <select
            className="dashboard-select"
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
          >
            {(monthOptionsForYear.length ? monthOptionsForYear : monthNames.map((_, i) => i + 1)).map((m) => (
              <option key={m} value={m}>{monthNames[m - 1]}</option>
            ))}
          </select>
          <select
            className="dashboard-select dashboard-select-year"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
          >
            {(yearOptions.length ? yearOptions : [currentYear]).map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="card dashboard-chart-card">
        <h3 className="dashboard-card-title">
          Work Hours ({monthNames[month - 1]} {year})
        </h3>
        {workData.length === 0 ? (
          <p className="dashboard-empty-state">No work-hours data for selected month.</p>
        ) : (
          <Bar data={workChart} />
        )}
      </div>

      <div className="card dashboard-chart-card">
        <h3 className="dashboard-card-title">Attendance Trend</h3>
        <Line data={trendChart} />
      </div>
    </div>
  );
}
