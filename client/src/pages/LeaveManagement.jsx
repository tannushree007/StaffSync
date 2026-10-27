
import { useCallback, useEffect, useState } from "react";

const API = "http://localhost:5000/api/leaves";

const initialForm = {
  employeeName: "",
  leaveType: "Casual Leave",
  fromDate: "",
  toDate: "",
  reason: "",
};

function LeaveManagement() {
  const [requests, setRequests] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const loadRequests = useCallback(async () => {
    try {
      const response = await fetch(API);
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not load leave requests.");
      }

      setRequests(result.leaves || []);
    } catch (error) {
      setMessage(error.message || "Could not connect to the server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const handleChange = (event) => {
    setForm((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");

    if (form.toDate < form.fromDate) {
      setMessage("End date cannot be earlier than start date.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not submit leave request.");
      }

      setForm(initialForm);
      setMessage("Leave request submitted successfully! 💜");
      await loadRequests();
    } catch (error) {
      setMessage(error.message || "Could not submit leave request.");
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (id, status) => {
    setMessage("");

    try {
      const response = await fetch(`${API}/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not update leave status.");
      }

      setMessage(`Leave request ${status.toLowerCase()} successfully.`);
      await loadRequests();
    } catch (error) {
      setMessage(error.message || "Could not update leave status.");
    }
  };

  return (
    <div style={{ padding: "28px" }}>
      <h1>Leave Management 🌿</h1>
      <p>Submit leave requests and manage their approval status.</p>

      {message && (
        <p role="status" style={{ margin: "16px 0" }}>
          {message}
        </p>
      )}

      <form
        onSubmit={handleSubmit}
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
        <input
          name="employeeName"
          placeholder="Employee name"
          value={form.employeeName}
          onChange={handleChange}
          required
          style={inputStyle}
        />

        <select
          name="leaveType"
          value={form.leaveType}
          onChange={handleChange}
          style={inputStyle}
        >
          <option>Casual Leave</option>
          <option>Sick Leave</option>
          <option>Earned Leave</option>
          <option>Other</option>
        </select>

        <label>
          From date
          <input
            type="date"
            name="fromDate"
            value={form.fromDate}
            onChange={handleChange}
            required
            style={inputStyle}
          />
        </label>

        <label>
          To date
          <input
            type="date"
            name="toDate"
            value={form.toDate}
            min={form.fromDate || undefined}
            onChange={handleChange}
            required
            style={inputStyle}
          />
        </label>

        <textarea
          name="reason"
          placeholder="Reason for leave"
          value={form.reason}
          onChange={handleChange}
          required
          style={{ ...inputStyle, minHeight: "75px" }}
        />

        <button type="submit" style={buttonStyle} disabled={saving}>
          {saving ? "Submitting..." : "+ Submit Leave Request"}
        </button>
      </form>

      <div
        style={{
          background: "white",
          padding: "20px",
          borderRadius: "14px",
          overflowX: "auto",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <h3>Leave Requests ({requests.length})</h3>
          <button type="button" onClick={loadRequests}>
            Refresh
          </button>
        </div>

        {loading ? (
          <p>Loading leave requests...</p>
        ) : requests.length === 0 ? (
          <p>No leave requests yet. Submit your first request above.</p>
        ) : (
          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={cellStyle}>Employee</th>
                <th style={cellStyle}>Leave Type</th>
                <th style={cellStyle}>Dates</th>
                <th style={cellStyle}>Reason</th>
                <th style={cellStyle}>Status</th>
                <th style={cellStyle}>Action</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((request) => (
                <tr key={request._id}>
                  <td style={cellStyle}>{request.employeeName}</td>
                  <td style={cellStyle}>{request.leaveType}</td>
                  <td style={cellStyle}>
                    {request.fromDate} to {request.toDate}
                  </td>
                  <td style={cellStyle}>{request.reason}</td>
                  <td style={cellStyle}>{request.status}</td>
                  <td style={cellStyle}>
                    {request.status === "Pending" ? (
                      <div style={{ display: "flex", gap: "6px" }}>
                        <button
                          type="button"
                          onClick={() => updateStatus(request._id, "Approved")}
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => updateStatus(request._id, "Rejected")}
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      "Reviewed"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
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

const buttonStyle = {
  padding: "12px",
  background: "#7254c8",
  color: "white",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer",
};

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
  textAlign: "left",
};

const cellStyle = {
  padding: "12px",
  borderBottom: "1px solid #eee",
};

export default LeaveManagement;
