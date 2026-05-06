import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import IconSidebar from "../components/IconSidebar";
import TeamSidebar from "../components/TeamSidebar";
import { Outlet } from 'react-router-dom';
import { consumeWelcomeMessage, getAuthUser } from '../utils/auth';
import "../styles/mainlayout.css";

function MainLayout() {
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [welcomeMessage, setWelcomeMessage] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const authUser = getAuthUser();
  const isAdmin = authUser?.role === "admin";

  useEffect(() => {
    const message = consumeWelcomeMessage();
    if (!message) return;
    setWelcomeMessage(message);
    const timeout = setTimeout(() => setWelcomeMessage(""), 3000);
    return () => clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (!isAdmin) {
      setIsSidebarOpen(false);
    }
  }, [isAdmin]);

  const handleToggleSidebar = () => {
    setIsSidebarOpen((prev) => !prev);
  };

  const handleEmployeeSelect = (member) => {
    setSelectedEmployee(member);
    setIsSidebarOpen(false);
  };

  return (
    <div className={`app-shell ${isAdmin ? "app-shell-admin" : ""} ${isSidebarOpen ? "sidebar-open" : ""}`}>
      <Navbar
        isAdmin={isAdmin}
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={handleToggleSidebar}
      />
      <div className="app-shell-body">
        {isAdmin ? <div className={`app-shell-overlay ${isSidebarOpen ? "visible" : ""}`} onClick={handleToggleSidebar} /> : null}
        {isAdmin ? <IconSidebar isOpen={isSidebarOpen} /> : null}
        {isAdmin ? <TeamSidebar isOpen={isSidebarOpen} onEmployeeSelect={handleEmployeeSelect} /> : null}
        <div className="content">
          {welcomeMessage ? (
            <div className="welcome-banner">
              {welcomeMessage}
            </div>
          ) : null}
          <Outlet
            context={{
              selectedEmployee: isAdmin
                ? selectedEmployee
                : authUser?.employee_id
                  ? { id: authUser.employee_id, name: authUser.employee_name || authUser.name }
                  : null
            }}
          />
        </div>
      </div>
    </div>
  );
}

export default MainLayout;
