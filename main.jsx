import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

function App() {
  const [page, setPage] = useState("Overview");

  const [complaints, setComplaints] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("hostelcare_complaints")) || [];
    } catch {
      return [];
    }
  });

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    studentName: "",
    title: "",
    description: "",
    category: "Electrical",
    block: "",
    room: "",
    priority: "Medium",
    contact: "",
  });

  useEffect(() => {
    localStorage.setItem(
      "hostelcare_complaints",
      JSON.stringify(complaints)
    );
  }, [complaints]);

  const total = complaints.length;

  const pending = complaints.filter(
    (c) => c.status === "Pending"
  ).length;

  const progress = complaints.filter(
    (c) => c.status === "In Progress"
  ).length;

  const resolved = complaints.filter(
    (c) => c.status === "Resolved"
  ).length;

  function addComplaint(e) {
    e.preventDefault();

    const newComplaint = {
      ...form,
      id: "HC-" + Date.now().toString().slice(-6),
      status: "Pending",
      date: new Date().toLocaleDateString(),
    };

    setComplaints((prev) => [newComplaint, ...prev]);

    setForm({
      studentName: "",
      title: "",
      description: "",
      category: "Electrical",
      block: "",
      room: "",
      priority: "Medium",
      contact: "",
    });

    setShowForm(false);
    setPage("Complaints");
  }

  function updateStatus(id, newStatus) {
    setComplaints((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, status: newStatus } : c
      )
    );
  }

  function deleteComplaint(id) {
    setComplaints((prev) =>
      prev.filter((c) => c.id !== id)
    );
  }

  const filteredComplaints = complaints.filter((c) => {
    const matchesSearch =
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.studentName.toLowerCase().includes(search.toLowerCase()) ||
      c.id.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || c.status === filter;

    return matchesSearch && matchesFilter;
  });

  const categoryCounts = [
    "Electrical",
    "Plumbing",
    "Cleaning",
    "Wi-Fi",
    "Other",
  ].map((category) => ({
    category,
    count: complaints.filter(
      (c) => c.category === category
    ).length,
  }));

  return (
    <div className="app">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">🏠</div>
          <div>
            <h2>HostelCare</h2>
            <p>Complaint Management</p>
          </div>
        </div>

        <p className="menu-heading">MENU</p>

        <button
          className={`nav-item ${page === "Overview" ? "active" : ""}`}
          onClick={() => setPage("Overview")}
        >
          <span>▦</span> Overview
        </button>

        <button
          className={`nav-item ${page === "Complaints" ? "active" : ""}`}
          onClick={() => setPage("Complaints")}
        >
          <span>📋</span> Complaints
        </button>

        <button
          className="nav-item"
          onClick={() => setShowForm(true)}
        >
          <span>＋</span> Submit Complaint
        </button>

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">HC</div>
            <div>
              <strong>Hostel Admin</strong>
              <p>Administrator</p>
            </div>
          </div>
        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content">

        <header className="topbar">
          <div>
            <h1>{page}</h1>
            <p>Welcome to HostelCare Dashboard</p>
          </div>

          <button
            className="primary-btn"
            onClick={() => setShowForm(true)}
          >
            + New Complaint
          </button>
        </header>

        {/* OVERVIEW PAGE */}

        {page === "Overview" && (
          <>
            <section className="stats-grid">

              <div className="stat-card">
                <div className="stat-icon purple">📋</div>
                <p>Total Complaints</p>
                <h2>{total}</h2>
              </div>

              <div className="stat-card">
                <div className="stat-icon orange">⏳</div>
                <p>Pending</p>
                <h2>{pending}</h2>
              </div>

              <div className="stat-card">
                <div className="stat-icon blue">🔄</div>
                <p>In Progress</p>
                <h2>{progress}</h2>
              </div>

              <div className="stat-card">
                <div className="stat-icon green">✓</div>
                <p>Resolved</p>
                <h2>{resolved}</h2>
              </div>

            </section>

            <section className="dashboard-grid">

              {/* CATEGORY CHART */}

              <div className="panel">
                <div className="panel-header">
                  <h3>Complaints by Category</h3>
                  <span>Category analysis</span>
                </div>

                {categoryCounts.map((item) => (
                  <div className="category-row" key={item.category}>
                    <div className="category-info">
                      <span>{item.category}</span>
                      <strong>{item.count}</strong>
                    </div>

                    <div className="bar-bg">
                      <div
                        className="bar-fill"
                        style={{
                          width:
                            total === 0
                              ? "0%"
                              : `${(item.count / total) * 100}%`,
                        }}
                      ></div>
                    </div>
                  </div>
                ))}

              </div>

              {/* STATUS SUMMARY */}

              <div className="panel">
                <div className="panel-header">
                  <h3>Complaint Status</h3>
                  <span>Current overview</span>
                </div>

                <div className="status-summary">

                  <div className="status-box pending-box">
                    <h2>{pending}</h2>
                    <p>Pending</p>
                  </div>

                  <div className="status-box progress-box">
                    <h2>{progress}</h2>
                    <p>In Progress</p>
                  </div>

                  <div className="status-box resolved-box">
                    <h2>{resolved}</h2>
                    <p>Resolved</p>
                  </div>

                </div>

                <div className="resolution">
                  <p>Resolution Rate</p>

                  <h2>
                    {total === 0
                      ? "0%"
                      : `${Math.round((resolved / total) * 100)}%`}
                  </h2>

                  <div className="bar-bg">
                    <div
                      className="bar-fill green-fill"
                      style={{
                        width:
                          total === 0
                            ? "0%"
                            : `${(resolved / total) * 100}%`,
                      }}
                    ></div>
                  </div>
                </div>
              </div>

            </section>

            {/* RECENT COMPLAINTS */}

            <section className="panel recent-panel">

              <div className="panel-header">
                <h3>Recent Complaints</h3>

                <button
                  className="text-btn"
                  onClick={() => setPage("Complaints")}
                >
                  View All →
                </button>
              </div>

              {complaints.length === 0 ? (
                <div className="empty-state">
                  <div>📭</div>
                  <h3>No complaints yet</h3>
                  <p>Submitted complaints will appear here.</p>

                  <button
                    className="primary-btn"
                    onClick={() => setShowForm(true)}
                  >
                    Submit your first complaint
                  </button>
                </div>
              ) : (
                <div className="complaint-list">
                  {complaints.slice(0, 5).map((c) => (
                    <ComplaintCard
                      key={c.id}
                      complaint={c}
                      updateStatus={updateStatus}
                      deleteComplaint={deleteComplaint}
                    />
                  ))}
                </div>
              )}

            </section>
          </>
        )}

        {/* COMPLAINTS PAGE */}

        {page === "Complaints" && (
          <section className="panel">

            <div className="panel-header">
              <h3>All Complaints</h3>
              <span>{total} total complaints</span>
            </div>

            <div className="filter-row">

              <input
                type="text"
                placeholder="Search complaint, student or ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="All">All Status</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>

            </div>

            {filteredComplaints.length === 0 ? (
              <div className="empty-state">
                <div>🔍</div>
                <h3>No complaints found</h3>
                <p>Try changing your search or filter.</p>
              </div>
            ) : (
              <div className="complaint-list">
                {filteredComplaints.map((c) => (
                  <ComplaintCard
                    key={c.id}
                    complaint={c}
                    updateStatus={updateStatus}
                    deleteComplaint={deleteComplaint}
                  />
                ))}
              </div>
            )}

          </section>
        )}

      </main>

      {/* NEW COMPLAINT FORM */}

      {showForm && (
        <div className="modal-overlay">

          <div className="modal">

            <div className="modal-header">
              <div>
                <h2>Submit Complaint</h2>
                <p>Fill in the details below</p>
              </div>

              <button
                className="close-btn"
                onClick={() => setShowForm(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={addComplaint}>

              <label>Student Name *</label>
              <input
                required
                value={form.studentName}
                onChange={(e) =>
                  setForm({ ...form, studentName: e.target.value })
                }
                placeholder="Enter your name"
              />

              <label>Complaint Title *</label>
              <input
                required
                value={form.title}
                onChange={(e) =>
                  setForm({ ...form, title: e.target.value })
                }
                placeholder="Enter complaint title"
              />

              <label>Description *</label>
              <textarea
                required
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Describe your issue..."
                rows="3"
              />

              <div className="form-row">

                <div>
                  <label>Category</label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                  >
                    <option>Electrical</option>
                    <option>Plumbing</option>
                    <option>Cleaning</option>
                    <option>Wi-Fi</option>
                    <option>Food</option>
                    <option>Maintenance</option>
                    <option>Other</option>
                  </select>
                </div>

                <div>
                  <label>Priority</label>
                  <select
                    value={form.priority}
                    onChange={(e) =>
                      setForm({ ...form, priority: e.target.value })
                    }
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </div>

              </div>

              <div className="form-row">

                <div>
                  <label>Block *</label>
                  <input
                    required
                    value={form.block}
                    onChange={(e) =>
                      setForm({ ...form, block: e.target.value })
                    }
                    placeholder="Block name"
                  />
                </div>

                <div>
                  <label>Room Number *</label>
                  <input
                    required
                    value={form.room}
                    onChange={(e) =>
                      setForm({ ...form, room: e.target.value })
                    }
                    placeholder="Room number"
                  />
                </div>

              </div>

              <label>Contact (Optional)</label>
              <input
                value={form.contact}
                onChange={(e) =>
                  setForm({ ...form, contact: e.target.value })
                }
                placeholder="Phone number or email"
              />

              <div className="form-buttons">

                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="primary-btn">
                  Submit Complaint
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}

// COMPLAINT CARD

function ComplaintCard({ complaint, updateStatus, deleteComplaint }) {
  return (
    <div className="complaint-card">

      <div className="complaint-details">

        <div className="complaint-top">
          <strong>{complaint.title}</strong>
          <span className={`status ${complaint.status.replace(" ", "-").toLowerCase()}`}>
            {complaint.status}
          </span>
        </div>

        <p>{complaint.description}</p>

        <div className="complaint-meta">
          <span>🆔 {complaint.id}</span>
          <span>👤 {complaint.studentName}</span>
          <span>📍 {complaint.block} / Room {complaint.room}</span>
          <span>🏷️ {complaint.category}</span>
          <span>📅 {complaint.date}</span>
        </div>

        <span className={`priority ${complaint.priority.toLowerCase()}`}>
          {complaint.priority} Priority
        </span>

      </div>

      <div className="complaint-actions">

        <select
          value={complaint.status}
          onChange={(e) =>
            updateStatus(complaint.id, e.target.value)
          }
        >
          <option>Pending</option>
          <option>In Progress</option>
          <option>Resolved</option>
        </select>

        <button
          className="delete-btn"
          onClick={() => {
            if (window.confirm("Delete this complaint?")) {
              deleteComplaint(complaint.id);
            }
          }}
        >
          Delete
        </button>

      </div>

    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);