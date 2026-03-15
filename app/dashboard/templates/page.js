"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FiHome,
  FiFilePlus,
  FiCheckCircle,
  FiUsers,
  FiLayers,
  FiSettings,
  FiEdit,
  FiTrash2,
  FiUpload,
} from "react-icons/fi";

export default function ManageTemplates() {
  const router = useRouter();
  const fileInputRef = useRef(null);

  const [templates, setTemplates] = useState([
    {
      id: 1,
      name: "Academic Degree Certificate",
      type: "pdf",
      file: null,
      createdAt: "2026-02-15",
    },
    {
      id: 2,
      name: "Course Completion Certificate",
      type: "image",
      file: null,
      createdAt: "2026-02-16",
    },
  ]);

  const detectTemplateType = (file) => {
    if (file.type === "application/pdf") return "pdf";
    if (file.type.startsWith("image/")) return "image";
    if (file.type === "text/html") return "html";
    return "unknown";
  };

  const handleAddTemplateClick = () => {
    fileInputRef.current.click();
  };

  const handleFileSelected = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const name = prompt("Enter template name:");
    if (!name) return;

    const newTemplate = {
      id: Date.now(),
      name,
      type: detectTemplateType(file),
      file,
      createdAt: new Date().toISOString().split("T")[0],
    };

    setTemplates((prev) => [...prev, newTemplate]);
    e.target.value = null;
  };

  const handleEdit = (id) => {
    alert(`Edit template ID: ${id} (open editor here)`);
  };

  const handleDelete = (id) => {
    if (confirm("Delete this template permanently?")) {
      setTemplates((prev) => prev.filter((t) => t.id !== id));
    }
  };

  return (
    <div className="dashboard">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="logo">
          <img src="/img/logo.png" alt="TrustiQR Logo" />
          <span>TrustiQR</span>
        </div>

        <ul>
          <li onClick={() => router.push("/dashboard")}><FiHome /> Dashboard</li>
          <li onClick={() => router.push("/dashboard/create")}><FiFilePlus /> Create New Certificates</li>
          <li onClick={() => router.push("/dashboard/verify")}><FiCheckCircle /> Verify Certificate</li>
          <li className="active"><FiLayers /> Manage Templates</li>
          <li onClick={() => router.push("/dashboard/users")}><FiUsers /> User Accounts</li>
          <li onClick={() => router.push("/dashboard/settings")}><FiSettings /> Settings</li>
        </ul>
      </aside>

      {/* Main */}
      <main className="main">
        <div className="create-navbar">
          <h1>Manage Templates</h1>
          <button className="primary small-btn" onClick={handleAddTemplateClick}>
            <FiUpload /> Upload Template
          </button>
        </div>

        <input
          type="file"
          ref={fileInputRef}
          hidden
          accept=".pdf,image/*,.html"
          onChange={handleFileSelected}
        />

        <div className="template-grid">
          {templates.map((template) => (
            <div key={template.id} className="card template-card">
              <h3>{template.name}</h3>
              <p><strong>Type:</strong> {template.type.toUpperCase()}</p>
              <p><strong>Created:</strong> {template.createdAt}</p>

              <div className="template-actions">
                <button onClick={() => handleEdit(template.id)}>
                  <FiEdit /> Edit
                </button>
                <button className="danger" onClick={() => handleDelete(template.id)}>
                  <FiTrash2 /> Delete
                </button>
              </div>
            </div>
          ))}

          {templates.length === 0 && <p>No templates uploaded yet.</p>}
        </div>
      </main>
    </div>
  );
}