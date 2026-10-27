
import { useCallback, useEffect, useState } from "react";

const API = "http://localhost:5000/api/employees";

const emptyForm = {
  employeeId: "",
  name: "",
  email: "",
  department: "",
  designation: "",
  salary: "",
};

function Employees() {
  const [employees, setEmployees] = useState([]);
  const [message, setMessage] = useState("Loading employees...");
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const loadEmployees = useCallback(async () => {
    try {
      const response = await fetch(API);
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load employees.");
      }

      setEmployees(data.employees || []);
      setMessage("");
    } catch (error) {
      setMessage(error.message || "Backend connection failed.");
    }
  }, []);

  useEffect(() => {
    loadEmployees();
  }, [loadEmployees]);

  const handleChange = (event) => {
    setForm((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
  };

  const startEdit = (employee) => {
    setEditingId(employee._id);
    setForm({
      employeeId: employee.employeeId || "",
      name: employee.name || "",
      email: employee.email || "",
      department: employee.department || "",
      designation: employee.designation || "",
      salary: employee.salary ?? "",
    });
    setMessage("");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const saveEmployee = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const response = await fetch(`${API}/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          salary: Number(form.salary),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update employee.");
      }

      setEditingId(null);
      setForm(emptyForm);
      setMessage("Employee updated successfully! 💜");
      await loadEmployees();
    } catch (error) {
      setMessage(error.message || "Unable to update employee.");
    } finally {
      setSaving(false);
    }
  };

  const deleteEmployee = async (employee) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${employee.name}? This cannot be undone.`
    );

    if (!confirmed) return;

    setMessage("");

    try {
      const response = await fetch(`${API}/${employee._id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete employee.");
      }

      if (editingId === employee._id) cancelEdit();

      setMessage("Employee deleted successfully.");
      await loadEmployees();
    } catch (error) {
      setMessage(error.message || "Unable to delete employee.");
    }
  };

  return (
    <div style={{ padding: "28px" }}>
      <h1>Employees 👥</h1>
      <p>View and manage employee records in your StaffSync workspace.</p>

      {message && (
        <p role="status" style={{ margin: "16px 0" }}>
          {message}
        </p>
      )}

      {editingId && (
        <form
          onSubmit={saveEmployee}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "14px",
            margin: "24px 0",
            background: "white",
            padding: "22px",
            borderRadius: "14px",
          }}
        >
          <h2 style={{ gridColumn: "1 / -1", margin: 0 }}>
            Edit Employee
          </h2>

          {[
            ["employeeId", "Employee ID"],
            ["name", "Full Name"],
            ["email", "Email"],
            ["department", "Department"],
            ["designation", "Designation"],
            ["salary", "Salary"],
          ].map(([name, label]) => (
            <label key={name}>
              {label}
              <input
                name={name}
                type={name === "salary" ? "number" : name === "email" ? "email" : "text"}
                min={name === "salary" ? "0" : undefined}
                step={name === "salary" ? "0.01" : undefined}
                value={form[name]}
                onChange={handleChange}
                required
                style={inputStyle}
              />
            </label>
          ))}

          <div
            style={{
              gridColumn: "1 / -1",
              display: "flex",
              gap: "10px",
              flexWrap: "wrap",
            }}
          >
            <button type="submit" style={buttonStyle} disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </button>
            <button type="button" onClick={cancelEdit} style={cancelStyle}>
              Cancel
            </button>
          </div>
        </form>
      )}

      <div style={{ overflowX: "auto", marginTop: "20px" }}>
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            background: "white",
          }}
        >
          <thead>
            <tr>
              {[
                "Employee ID",
                "Name",
                "Email",
                "Department",
                "Designation",
                "Salary",
                "Actions",
              ].map((heading) => (
                <th key={heading} style={cellStyle}>
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {employees.map((employee) => (
              <tr key={employee._id}>
                <td style={cellStyle}>{employee.employeeId}</td>
                <td style={cellStyle}>{employee.name}</td>
                <td style={cellStyle}>{employee.email}</td>
                <td style={cellStyle}>{employee.department}</td>
                <td style={cellStyle}>{employee.designation}</td>
                <td style={cellStyle}>
                  ₹{Number(employee.salary || 0).toLocaleString("en-IN")}
                </td>
                <td style={cellStyle}>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      type="button"
                      onClick={() => startEdit(employee)}
                      style={buttonStyle}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteEmployee(employee)}
                      style={deleteStyle}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {employees.length === 0 && !message && (
        <p style={{ marginTop: "20px" }}>No employees added yet.</p>
      )}
    </div>
  );
}

const inputStyle = {
  display: "block",
  width: "100%",
  boxSizing: "border-box",
  padding: "11px",
  marginTop: "6px",
  border: "1px solid #ddd",
  borderRadius: "8px",
};

const cellStyle = {
  padding: "12px",
  textAlign: "left",
  borderBottom: "1px solid #eee",
};

const buttonStyle = {
  padding: "9px 13px",
  background: "#7254c8",
  color: "white",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer",
};

const cancelStyle = {
  padding: "9px 13px",
  background: "#eee9fa",
  color: "#49358a",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer",
};

const deleteStyle = {
  ...buttonStyle,
  background: "#b83b52",
};

export default Employees;
