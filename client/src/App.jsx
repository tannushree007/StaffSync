
import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  useLocation,
  Navigate,
} from "react-router-dom";
import "./App.css";

import Employees from "./pages/Employees";
import Attendance from "./pages/Attendance";
import LeaveManagement from "./pages/LeaveManagement";
import Departments from "./pages/Departments";


function Dashboard() {
  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(true);
  const [loading, setLoading] = useState(true);

  const emptyForm = {
    employeeId: "",
    name: "",
    email: "",
    department: "",
    designation: "",
    salary: "",
  };

  const [form, setForm] = useState(emptyForm);

  const loadDashboard = async () => {
    setLoading(true);

    try {
      const [employeeResponse, attendanceResponse, leaveResponse] =
        await Promise.all([
          fetch("http://localhost:5000/api/employees"),
          fetch("http://localhost:5000/api/attendance"),
          fetch("http://localhost:5000/api/leaves"),
        ]);

      const [employeeData, attendanceData, leaveData] = await Promise.all([
        employeeResponse.json(),
        attendanceResponse.json(),
        leaveResponse.json(),
      ]);

      if (
        !employeeResponse.ok ||
        !attendanceResponse.ok ||
        !leaveResponse.ok
      ) {
        throw new Error("Could not load all dashboard information.");
      }

      setEmployees(employeeData.employees || []);
      setAttendance(attendanceData.data || []);
      setLeaves(leaveData.leaves || []);
      setMessage("");
    } catch (error) {
      setMessage(error.message || "Backend connection failed.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const today = new Date();
  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  const presentToday = attendance.filter(
    (record) =>
      record.date === todayString &&
      record.status === "Present"
  ).length;

  const onLeaveToday = leaves.filter(
    (leave) =>
      leave.status === "Approved" &&
      leave.fromDate <= todayString &&
      leave.toDate >= todayString
  ).length;

  const pendingLeaves = leaves.filter(
    (leave) => leave.status === "Pending"
  ).length;

  const departments = new Set(
    employees
      .map((employee) => employee.department?.trim())
      .filter(Boolean)
  ).size;

  const payroll = employees.reduce(
    (total, employee) => total + (Number(employee.salary) || 0),
    0
  );

  const recentEmployees = [...employees]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    )
    .slice(0, 5);

  const filteredEmployees = employees.filter((employee) =>
    [
      employee.employeeId,
      employee.name,
      employee.email,
      employee.department,
      employee.designation,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const fields = [
    { name: "employeeId", label: "Employee ID", placeholder: "e.g. EMP003" },
    { name: "name", label: "Full Name", placeholder: "Enter full name" },
    { name: "email", label: "Email Address", placeholder: "name@example.com" },
    { name: "department", label: "Department", placeholder: "e.g. Engineering" },
    { name: "designation", label: "Designation", placeholder: "e.g. Developer" },
    { name: "salary", label: "Monthly Salary (₹)", placeholder: "e.g. 30000" },
  ];

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");

    try {
      const response = await fetch("http://localhost:5000/api/employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          salary: Number(form.salary),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Could not add employee.");
        return;
      }

      setMessage("Employee added successfully!");
      setForm(emptyForm);
      await loadDashboard();
    } catch {
      setMessage("Backend connection failed. Check your server.");
    }
  };

  const stats = [
    {
      label: "TOTAL EMPLOYEES",
      value: employees.length,
      icon: "♙",
      note: "Employee records in your workspace",
    },
    {
      label: "PRESENT TODAY",
      value: presentToday,
      icon: "✓",
      note: `Attendance records for ${todayString}`,
    },
    {
      label: "ON LEAVE TODAY",
      value: onLeaveToday,
      icon: "◷",
      note: "Approved leave covering today",
    },
    {
      label: "PENDING LEAVES",
      value: pendingLeaves,
      icon: "▤",
      note: "Requests awaiting a decision",
    },
    {
      label: "DEPARTMENTS",
      value: departments,
      icon: "▦",
      note: "Departments across your team",
    },
    {
      label: "MONTHLY PAYROLL",
      value: `₹${payroll.toLocaleString("en-IN")}`,
      icon: "₹",
      note: "Sum of recorded monthly salaries",
    },
  ];

  return (
    <>
      <section className="welcome-banner">
        <div>
          <p className="eyebrow" style={{ color: "#eee5ff" }}>
            YOUR PEOPLE, ONE PLACE
          </p>
          <h2>Welcome to StaffSync ✨</h2>
          <p>
            Your HR overview at a glance. Track your team, attendance,
            payroll and leave requests in one place.
          </p>
        </div>
        <div className="banner-icon">✿</div>
      </section>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          flexWrap: "wrap",
          marginBottom: 18,
        }}
      >
        <p className="panel-subtitle" style={{ margin: 0 }}>
          {today.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </p>

        <button
          type="button"
          className="primary-button"
          onClick={loadDashboard}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "↻ Refresh dashboard"}
        </button>
      </div>

      {message && (
        <p className="message" role="status">
          {message}
        </p>
      )}

      <section className="stats-grid">
        {stats.map((stat) => (
          <div className="stat-card" key={stat.label}>
            <div className="stat-top">
              <span className="stat-label">{stat.label}</span>
              <span className="stat-icon">{stat.icon}</span>
            </div>
            <p className="stat-value">
              {loading ? "—" : stat.value}
            </p>
            <p className="stat-note">{stat.note}</p>
          </div>
        ))}
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Quick Actions</h2>
            <p className="panel-subtitle">
              Jump straight to the task you need.
            </p>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: 14,
          }}
        >
          {[
            { title: "Manage Employees", desc: "Edit team records", path: "/employees", icon: "♙" },
            { title: "Mark Attendance", desc: "Record daily attendance", path: "/attendance", icon: "✓" },
            { title: "Review Leaves", desc: "Approve or reject requests", path: "/leaves", icon: "▤" },
            { title: "Departments", desc: "Explore your departments", path: "/departments", icon: "▦" },
          ].map((action) => (
            <NavLink
              to={action.path}
              key={action.path}
              style={{
                textDecoration: "none",
                color: "inherit",
                padding: 18,
                border: "1px solid #ece6f7",
                borderRadius: 14,
                background: "#fcfaff",
              }}
            >
              <div style={{ fontSize: 24, marginBottom: 10, color: "#8061c9" }}>
                {action.icon}
              </div>
              <strong>{action.title}</strong>
              <p className="panel-subtitle" style={{ marginBottom: 0 }}>
                {action.desc}
              </p>
            </NavLink>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Recent Employees</h2>
            <p className="panel-subtitle">
              The latest employee records in your workspace.
            </p>
          </div>
          <NavLink
            to="/employees"
            style={{ color: "#8061c9", fontWeight: 600, textDecoration: "none" }}
          >
            Manage team →
          </NavLink>
        </div>

        <div className="table-wrap">
          <table className="employee-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Employee ID</th>
                <th>Department</th>
                <th>Designation</th>
              </tr>
            </thead>
            <tbody>
              {recentEmployees.map((employee) => (
                <tr key={employee._id}>
                  <td>
                    <div className="employee-name">{employee.name}</div>
                    <div className="employee-email">{employee.email}</div>
                  </td>
                  <td>{employee.employeeId}</td>
                  <td>
                    <span className="department-badge">
                      {employee.department}
                    </span>
                  </td>
                  <td>{employee.designation}</td>
                </tr>
              ))}
              {!loading && recentEmployees.length === 0 && (
                <tr>
                  <td colSpan="4" className="empty-state">
                    No employees found yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Add a new employee</h2>
            <p className="panel-subtitle">
              Add employee details to your StaffSync workspace.
            </p>
          </div>
          <button
            type="button"
            className="primary-button"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? "− Hide form" : "+ Add employee"}
          </button>
        </div>

        {showForm && (
          <form className="employee-form" onSubmit={handleSubmit}>
            {fields.map((field) => (
              <div className="form-field" key={field.name}>
                <label htmlFor={field.name}>{field.label}</label>
                <input
                  id={field.name}
                  name={field.name}
                  type={
                    field.name === "email"
                      ? "email"
                      : field.name === "salary"
                      ? "number"
                      : "text"
                  }
                  placeholder={field.placeholder}
                  value={form[field.name]}
                  onChange={handleChange}
                  required
                  min={field.name === "salary" ? "0" : undefined}
                />
              </div>
            ))}
            <button type="submit" className="primary-button form-button">
              + Save employee
            </button>
          </form>
        )}
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Your team</h2>
            <p className="panel-subtitle">
              Browse and search employee records.
            </p>
          </div>
          <input
            className="search-input"
            type="search"
            placeholder="⌕  Search employees..."
            aria-label="Search employees"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="table-wrap">
          <table className="employee-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Employee ID</th>
                <th>Department</th>
                <th>Designation</th>
                <th>Monthly Salary</th>
              </tr>
            </thead>
            <tbody>
              {filteredEmployees.map((employee) => (
                <tr key={employee._id}>
                  <td>
                    <div className="employee-name">{employee.name}</div>
                    <div className="employee-email">{employee.email}</div>
                  </td>
                  <td>{employee.employeeId}</td>
                  <td>
                    <span className="department-badge">
                      {employee.department}
                    </span>
                  </td>
                  <td>{employee.designation}</td>
                  <td>
                    ₹{Number(employee.salary || 0).toLocaleString("en-IN")}
                  </td>
                </tr>
              ))}
              {filteredEmployees.length === 0 && (
                <tr>
                  <td colSpan="5" className="empty-state">
                    {employees.length === 0
                      ? "No employees yet. Add your first team member above."
                      : "No employees match your search."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function AppLayout() {
  const location = useLocation();

  const navItems = [
    { label: "Dashboard", path: "/", icon: "▦" },
    { label: "Employees", path: "/employees", icon: "♙" },
    { label: "Attendance", path: "/attendance", icon: "◷" },
    { label: "Leave Management", path: "/leaves", icon: "▤" },
    { label: "Departments", path: "/departments", icon: "▧" },
  ];

  const currentPage =
    navItems.find((item) => item.path === location.pathname)?.label ||
    "Dashboard";

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">S</div>
          <div>
            <h2>StaffSync</h2>
            <p>PEOPLE MANAGEMENT</p>
          </div>
        </div>

        <p className="nav-label">WORKSPACE</p>

        <nav>
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `nav-item${isActive ? " active" : ""}`
              }
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <p className="nav-label">MANAGEMENT</p>
        <div className="nav-item">
          <span className="nav-icon">⚙</span> Settings
        </div>

        <div className="sidebar-footer">
          <div>✦ &nbsp; StaffSync HR Suite</div>
          <p>People first. Always.</p>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="eyebrow">WORKSPACE / {currentPage.toUpperCase()}</p>
            <h1 className="page-title">{currentPage}</h1>
          </div>

          <div className="topbar-right">
            <div className="avatar">HR</div>
            <div className="admin-details">
              <p className="admin-name">HR Admin</p>
              <p className="admin-role">Administrator</p>
            </div>
          </div>
        </header>

        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/employees" element={<Employees />} />
          <Route path="/attendance" element={<Attendance />} />
          <Route path="/leaves" element={<LeaveManagement />} />
          <Route path="/departments" element={<Departments />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}

export default App;
