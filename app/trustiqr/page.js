"use client";

import { useRef, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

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

  const { currentUser, isLoadingUser } = useAuth();

  // ✅ EMPTY templates (real system behavior)
  const [templates, setTemplates] = useState([]);

  /* ------------------------------------
     AUTH PROTECTION
  ------------------------------------ */
  useEffect(() => {
    if (!isLoadingUser && !currentUser) {
      router.push("/login");
    }
  }, [currentUser, isLoadingUser, router]);

  if (isLoadingUser) {
    return <h6 className="text-generated">Loading...</h6>;
  }

  if (!currentUser) return null;

  /* ------------------------------------
     TEMPLATE FUNCTIONS
  ------------------------------------ */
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
      createdAt: new Date().toISOString().split("T")[0],
    };

    setTemplates((prev) => [...prev, newTemplate]);
    e.target.value = null;
  };

  const handleDelete = (id) => {
    if (confirm("Delete this template?")) {
      setTemplates((prev) => prev.filter((t) => t.id !== id));
    }
  };

  /* ------------------------------------
     UI
  ------------------------------------ */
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
          <li onClick={() => router.push("/dashboard/create")}><FiFilePlus /> Create Certificates</li>
          <li onClick={() => router.push("/dashboard/verify")}><FiCheckCircle /> Verify Certificate</li>
          <li className="active"><FiLayers /> Manage Templates</li>
          <li onClick={() => router.push("/dashboard/users")}><FiUsers /> User Accounts</li>
          <li onClick={() => router.push("/dashboard/settings")}><FiSettings /> Settings</li>
        </ul>
      </aside>

      {/* Main */}
      <main className="main">
        <div className="create-navbar">
          <h1>Certificate Templates</h1>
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
          {templates.length === 0 && (
            <p className="empty-state">
              No templates yet. Upload your first certificate template.
            </p>
          )}

          {templates.map((template) => (
            <div key={template.id} className="card template-card">
              <h3>{template.name}</h3>
              <p>Type: {template.type.toUpperCase()}</p>
              <p>Created: {template.createdAt}</p>

              <button
                className="danger"
                onClick={() => handleDelete(template.id)}
              >
                <FiTrash2 /> Delete
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}