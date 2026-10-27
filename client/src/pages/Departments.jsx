
import { useEffect, useMemo, useState } from "react";

const API = "http://localhost:5000/api/employees";

function Departments() {
  const [employees, setEmployees] = useState([]);
  const [message, setMessage] = useState("Loading departments...");
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState({});

  const loadEmployees = async () => {
    setMessage("Loading departments...");

    try {
      const response = await fetch(API);
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load departments.");
      }

      setEmployees(data.employees || []);
      setMessage("");
    } catch (error) {
      setMessage(
        error.message || "Backend connection failed. Please check your server."
      );
    }
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  const departments = useMemo(() => {
    const grouped = {};

    employees.forEach((employee) => {
      const name = employee.department?.trim();
      if (!name) return;

      if (!grouped[name]) {
        grouped[name] = [];
      }

      grouped[name].push(employee);
    });

    return Object.entries(grouped)
      .map(([name, members]) => ({
        name,
        members,
        count: members.length,
        payroll: members.reduce(
          (total, employee) => total + (Number(employee.salary) || 0),
          0
        ),
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [employees]);

  const filteredDepartments = departments.filter((department) =>
    department.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  const totalPayroll = employees.reduce(
    (total, employee) => total + (Number(employee.salary) || 0),
    0
  );

  const averageTeamSize = departments.length
    ? (employees.filter((employee) => employee.department?.trim()).length /
        departments.length).toFixed(1)
    : "0";

  const cardStyle = {
    background: "#fff",
    padding: "22px",
    borderRadius: "16px",
    boxShadow: "0 3px 15px #0000000a",
    border: "1px solid #eee8f8",
  };

  const statCards = [
    {
      label: "TOTAL DEPARTMENTS",
      value: departments.length,
      icon: "▦",
      note: "Unique departments",
    },
    {
      label: "ASSIGNED EMPLOYEES",
      value: employees.filter((employee) => employee.department?.trim()).length,
      icon: "♙",
      note: "Employees with a department",
    },
    {
      label: "MONTHLY PAYROLL",
      value: `₹${totalPayroll.toLocaleString("en-IN")}`,
      icon: "₹",
      note: "Across all employee records",
    },
    {
      label: "AVERAGE TEAM SIZE",
      value: averageTeamSize,
      icon: "◷",
      note: "Employees per department",
    },
  ];

  return (
    <div style={{ padding: "28px", color: "#302747" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "16px",
          flexWrap: "wrap",
        }}
      >
        <div>
          <p
            style={{
              color: "#8061c9",
              fontSize: "12px",
              fontWeight: 700,
              letterSpacing: "1.5px",
            }}
          >
            PEOPLE & ORGANIZATION
          </p>
          <h1 style={{ margin: "8px 0" }}>Departments 🏢</h1>
          <p style={{ color: "#77718a", marginTop: 0 }}>
            Explore your teams, employee distribution and monthly payroll.
          </p>
        </div>

        <button
          type="button"
          onClick={loadEmployees}
          disabled={message === "Loading departments..."}
          style={{
            background: "#8061c9",
            color: "white",
            border: "none",
            borderRadius: "10px",
            padding: "12px 18px",
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          ↻ Refresh
        </button>
      </div>

      {message && (
        <div
          role="status"
          style={{
            marginTop: "20px",
            padding: "14px",
            borderRadius: "10px",
            background: "#f4efff",
            color: "#7254c8",
          }}
        >
          {message}
          {message !== "Loading departments..." && (
            <button
              type="button"
              onClick={loadEmployees}
              style={{
                marginLeft: "12px",
                padding: "6px 10px",
                cursor: "pointer",
              }}
            >
              Try again
            </button>
          )}
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
          gap: "16px",
          marginTop: "24px",
        }}
      >
        {statCards.map((stat) => (
          <div key={stat.label} style={cardStyle}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "10px",
                color: "#77718a",
                fontSize: "12px",
                fontWeight: 700,
              }}
            >
              <span>{stat.label}</span>
              <span style={{ color: "#8061c9", fontSize: "20px" }}>
                {stat.icon}
              </span>
            </div>

            <h2
              style={{
                fontSize: "27px",
                color: "#302747",
                margin: "18px 0 8px",
                overflowWrap: "anywhere",
              }}
            >
              {message === "Loading departments..." ? "—" : stat.value}
            </h2>

            <p style={{ color: "#898397", fontSize: "13px", margin: 0 }}>
              {stat.note}
            </p>
          </div>
        ))}
      </div>

      <section style={{ ...cardStyle, marginTop: "24px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "14px",
            flexWrap: "wrap",
            marginBottom: "20px",
          }}
        >
          <div>
            <h2 style={{ margin: "0 0 7px" }}>Your departments</h2>
            <p style={{ color: "#898397", margin: 0, fontSize: "14px" }}>
              Select a department to view its full team.
            </p>
          </div>

          <input
            type="search"
            placeholder="⌕ Search departments..."
            aria-label="Search departments"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            style={{
              padding: "12px 14px",
              border: "1px solid #e5def2",
              borderRadius: "10px",
              outlineColor: "#8061c9",
              minWidth: "220px",
              maxWidth: "100%",
            }}
          />
        </div>

        {!message && filteredDepartments.length > 0 && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: "18px",
            }}
          >
            {filteredDepartments.map((department) => {
              const isExpanded = Boolean(expanded[department.name]);

              return (
                <article
                  key={department.name}
                  style={{
                    border: "1px solid #eee8f8",
                    borderTop: "4px solid #9174e8",
                    borderRadius: "14px",
                    padding: "20px",
                    background: "#fdfbff",
                    minWidth: 0,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: "12px",
                      alignItems: "flex-start",
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          color: "#8061c9",
                          fontSize: "23px",
                          marginBottom: "8px",
                        }}
                      >
                        ▦
                      </div>
                      <h3 style={{ margin: "0 0 8px", overflowWrap: "anywhere" }}>
                        {department.name}
                      </h3>
                      <p style={{ color: "#77718a", fontSize: "13px", margin: 0 }}>
                        {department.count}{" "}
                        {department.count === 1 ? "employee" : "employees"}
                      </p>
                    </div>

                    <span
                      style={{
                        background: "#eee7ff",
                        color: "#7254c8",
                        padding: "7px 10px",
                        borderRadius: "9px",
                        fontWeight: 700,
                      }}
                    >
                      {department.count}
                    </span>
                  </div>

                  <div
                    style={{
                      background: "#f3effb",
                      borderRadius: "10px",
                      padding: "12px",
                      marginTop: "18px",
                    }}
                  >
                    <p
                      style={{
                        margin: "0 0 5px",
                        color: "#77718a",
                        fontSize: "12px",
                      }}
                    >
                      MONTHLY PAYROLL
                    </p>
                    <strong style={{ color: "#7254c8", fontSize: "18px" }}>
                      ₹{department.payroll.toLocaleString("en-IN")}
                    </strong>
                  </div>

                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() =>
                      setExpanded((previous) => ({
                        ...previous,
                        [department.name]: !previous[department.name],
                      }))
                    }
                    style={{
                      marginTop: "16px",
                      width: "100%",
                      padding: "11px",
                      border: "1px solid #ddd2f4",
                      borderRadius: "9px",
                      background: "white",
                      color: "#7254c8",
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    {isExpanded ? "Hide team ↑" : "View team →"}
                  </button>

                  {isExpanded && (
                    <div
                      style={{
                        marginTop: "14px",
                        borderTop: "1px solid #eee8f8",
                        paddingTop: "8px",
                      }}
                    >
                      {department.members.map((employee) => (
                        <div
                          key={employee._id}
                          style={{
                            padding: "10px 0",
                            borderBottom: "1px solid #f0ebf7",
                          }}
                        >
                          <strong style={{ display: "block", fontSize: "14px" }}>
                            {employee.name}
                          </strong>
                          <span style={{ color: "#898397", fontSize: "12px" }}>
                            {employee.designation || "No designation"}
                          </span>
                          <div
                            style={{
                              color: "#898397",
                              fontSize: "12px",
                              overflowWrap: "anywhere",
                              marginTop: "3px",
                            }}
                          >
                            {employee.email}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}

        {!message && filteredDepartments.length === 0 && (
          <div
            style={{
              textAlign: "center",
              padding: "35px 12px",
              color: "#898397",
            }}
          >
            <div style={{ fontSize: "34px", marginBottom: "10px" }}>▦</div>
            <h3 style={{ color: "#302747" }}>
              {departments.length === 0
                ? "No departments yet"
                : "No matching departments"}
            </h3>
            <p>
              {departments.length === 0
                ? "Add employees with department details to see them here."
                : "Try another department name."}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

export default Departments;
