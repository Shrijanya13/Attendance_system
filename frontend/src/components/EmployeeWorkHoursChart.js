import { useEffect, useState } from "react";
import axios from "axios";
import {
  Bar
} from "react-chartjs-2";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export default function EmployeeWorkHoursChart() {
  const [workData, setWorkData] = useState([]);

  useEffect(() => {
    axios.get("http://localhost:5000/api/dashboard/work-hours")
      .then(res => setWorkData(res.data))
      .catch(err => console.log("Error fetching work hours", err));
  }, []);

  const workChart = {
    labels: workData.map(d => d.name),
    datasets: [
      {
        label: "Work Hours",
        data: workData.map(d => d.hours),
        backgroundColor: "#2d5bff"
      }
    ]
  };

  return (
    <div className="card">
      <h3>Work Hours</h3>
      <Bar data={workChart} />
    </div>
  );
}