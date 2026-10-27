
import { useEffect, useState } from "react";

const API = "http://localhost:5000/api";

export default function Attendance() {
  const [employees, setEmployees] = useState([]);
  const [records, setRecords] = useState([]);
  const [employeeId, setEmployeeId] = useState("");
  const [date, setDate] = useState(
    new Date().toLocaleDateString("en-CA")
  );
  const [status, setStatus] = useState("Present");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function loadData() {
    setLoading(true);
    setMessage("");

    try {
      const [employeeResponse, attendanceResponse] = await Promise.all([
        fetch(`${API}/employees`),
        fetch(`${API}/attendance`),
      ]);

      const employeeResult = await employeeResponse.json();
      const attendanceResult = await attendanceResponse.json();

      if (!employeeResponse.ok || !employeeResult.success) {
        throw new Error(employeeResult.message || "Could not load employees.");
      }

      if (!attendanceResponse.ok || !attendanceResult.success) {
        throw new Error(
          attendanceResult.message || "Could not load attendance."
        );
      }

      setEmployees(employeeResult.employees || []);
      setRecords(attendanceResult.data || []);
    } catch (error) {
      setMessage(error.message || "Could not connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function markAttendance(event) {
    event.preventDefault();
    setMessage("");

    if (!employeeId || !date || !status) {
      setMessage("Please select an employee, date, and status.");
      return;
    }

    try {
      const response = await fetch(`${API}/attendance`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ employeeId, date, status }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to save attendance.");
      }

      setMessage("Attendance saved successfully! 💜");
      await loadData();
    } catch (error) {
      setMessage(error.message || "Could not save attendance.");
    }
  }

  return (
    <div className="panel">
      <div className="panel-heading">
        <div>
          <h2>Attendance Management</h2>
          <p className="panel-subtitle">
            Mark attendance and view saved records.
          </p>
        </div>
      </div>

      {message && (
        <p role="status" style={{ margin: "12px 0" }}>
          {message}
        </p>
      )}

      <form
        onSubmit={markAttendance}
        className="employee-form"
        style={{ marginBottom: 24 }}
      >
        <div className="form-field">
          <label htmlFor="attendanceEmployee">Employee</label>
          <select
            id="attendanceEmployee"
            value={employeeId}
            onChange={(event) => setEmployeeId(event.target.value)}
            required
          >
            <option value="">Select an employee</option>
            {employees.map((employee) => (
              <option key={employee._id} value={employee._id}>
                {employee.name} {employee.employeeId ? `(${employee.employeeId})` : ""}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="attendanceDate">Date</label>
          <input
            id="attendanceDate"
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="attendanceStatus">Status</label>
          <select
            id="attendanceStatus"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option>Present</option>
            <option>Absent</option>
            <option>Half Day</option>
            <option>Leave</option>
          </select>
        </div>

        <button className="primary-button" type="submit">
          Save Attendance
        </button>
      </form>

      <div className="panel-heading">
        <div>
          <h3>Attendance Records</h3>
          <p className="panel-subtitle">
            {records.length} saved record(s)
          </p>
        </div>
        <button
          className="primary-button"
          type="button"
          onClick={loadData}
        >
          Refresh
        </button>
      </div>

      {loading ? (
        <p>Loading attendance...</p>
      ) : records.length === 0 ? (
        <div className="empty-state">
          No attendance records yet. Mark attendance above to get started.
        </div>
      ) : (
        <div className="table-wrap">
          <table className="employee-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record._id}>
                  <td>
                    {record.employeeId?.name || "Unknown employee"}
                  </td>
                  <td>{record.date}</td>
                  <td>
                    <span className="department-badge">
                      {record.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
