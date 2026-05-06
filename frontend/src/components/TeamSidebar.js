import React, { useEffect, useState } from "react";
import axios from "axios";
import "../styles/teamSidebar.css";

export default function TeamSidebar({ isOpen, onEmployeeSelect }) {
  const [team, setTeam] = useState([]);

  useEffect(() => {
    loadTeam();
  }, []);

  const loadTeam = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/employees"
      );
      setTeam(res.data);
    } catch {
      console.log("Team load error");

      // fallback demo data
      setTeam([
        { id: 1, name: "navneet" },
        { id: 2, name: "Harshad Parmar" },
        { id: 3, name: "Jigar Patel" },
        { id: 4, name: "krishnapal" },
        { id: 5, name: "Manthan Vishwakarma" },
        { id: 6, name: "Nirav" },
        { id: 7, name: "Ravi Vaghela" },
        { id: 8, name: "sandip" },
        { id: 9, name: "krunal" },
        { id: 10, name: "HIREN" },
      ]);
    }
  };

  return (
    <div className={`team-sidebar ${isOpen ? "is-open" : ""}`}>

      <h3>Team</h3>

      <div className="team-list">
        {team.map(member => (
          <div
            key={member.id}
            className="team-member"
            onClick={() => onEmployeeSelect && onEmployeeSelect(member)}
          >
            {member.name}
          </div>
        ))}
      </div>

    </div>
  );
}
