"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

import { db } from "@/firebase";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";

import {
  FiHome,
  FiFilePlus,
  FiCheckCircle,
  FiUsers,
  FiLayers,
  FiSettings,
} from "react-icons/fi";

export default function SettingsPage() {
  const router = useRouter();
  const { currentUser, isLoadingUser } = useAuth();

  const [settings, setSettings] = useState(null);
  const [saving, setSaving] = useState(false);

  /* ---------------------------------------
    AUTH GUARD
  --------------------------------------- */
  useEffect(() => {
    if (!isLoadingUser && !currentUser) {
      router.push("/login");
    }
  }, [currentUser, isLoadingUser, router]);

  /* ---------------------------------------
    LOAD SETTINGS & LOCALSTORAGE
  --------------------------------------- */
  useEffect(() => {
    if (!currentUser) return;

    const fetchSettings = async () => {
      const ref = doc(db, "users", currentUser.uid);
      const snap = await getDoc(ref);

      let userSettings = snap.exists() && snap.data().settings
        ? snap.data().settings
        : {
            darkMode: true,
            emailAlerts: true,
            multiUser: true,
            roleAccess: false,
            securityLock: true,
          };

      // Check localStorage for theme preference
      const storedTheme = localStorage.getItem("theme");
      if (storedTheme === "dark") userSettings.darkMode = true;
      if (storedTheme === "light") userSettings.darkMode = false;

      setSettings(userSettings);

      // Apply theme immediately
      applyTheme(userSettings.darkMode);
    };

    fetchSettings();
  }, [currentUser]);

  /* ---------------------------------------
    APPLY THEME
  --------------------------------------- */
  const applyTheme = (isDark) => {
    if (isDark) {
      document.body.classList.add("dark-theme");
      document.body.classList.remove("light-theme");
      localStorage.setItem("theme", "dark");
    } else {
      document.body.classList.add("light-theme");
      document.body.classList.remove("dark-theme");
      localStorage.setItem("theme", "light");
    }
  };

  /* ---------------------------------------
    TOGGLE SETTINGS
  --------------------------------------- */
  const toggleSetting = async (key) => {
    const updated = { ...settings, [key]: !settings[key] };
    setSettings(updated);
    setSaving(true);

    try {
      await setDoc(
        doc(db, "users", currentUser.uid),
        {
          settings: updated,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      // Apply theme immediately
      if (key === "darkMode") applyTheme(updated.darkMode);
    } catch (error) {
      console.error("Failed to save settings:", error);
      alert("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  if (isLoadingUser || !settings) {
    return <h6 className="text-generated">Loading Settings    ...</h6>;
  }

  /* ---------------------------------------
    UI
  --------------------------------------- */
  return (
    <div className="dashboard">
      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="logo">
          <img src="/img/logo.png" alt="TrustiQR Logo" />
          <span>TrustiQR</span>
        </div>
        <ul>
          <li onClick={() => router.push("/dashboard")}><FiHome /> Dashboard</li>
          <li onClick={() => router.push("/dashboard/create")}><FiFilePlus /> Create New Certificates</li>
          <li onClick={() => router.push("/dashboard/verify")}><FiCheckCircle /> Verify Certificate</li>
          <li onClick={() => router.push("/dashboard/templates")}><FiLayers /> Manage Templates</li>
          <li onClick={() => router.push("/dashboard/users")}><FiUsers /> User Accounts</li>
          <li className="active"><FiSettings /> Settings</li>
        </ul>
      </aside>

      {/* MAIN */}
      <main className="main">
        <div className="create-navbar">
          <h1>System Settings</h1>
          {saving && <span className="saving-indicator">Saving…</span>}
        </div>

        <div className="settings-grid">
          {/* Appearance */}
          <div className="card settings-card">
            <h3>Application Appearance</h3>
            <SettingRow
              label="Dark Mode"
              value={settings.darkMode}
              onChange={() => toggleSetting("darkMode")}
            />
          </div>

          {/* Notifications */}
          <div className="card settings-card">
            <h3>Notifications</h3>
            <SettingRow
              label="Email Alerts"
              value={settings.emailAlerts}
              onChange={() => toggleSetting("emailAlerts")}
            />
          </div>

          {/* Security */}
          <div className="card settings-card">
            <h3>Security & Access</h3>
            <SettingRow
              label="Security Lock"
              value={settings.securityLock}
              onChange={() => toggleSetting("securityLock")}
            />
          </div>

          {/* Roles */}
          <div className="card settings-card">
            <h3>User Permissions</h3>
            <SettingRow
              label="Multi User"
              value={settings.multiUser}
              onChange={() => toggleSetting("multiUser")}
            />
            <SettingRow
              label="Role Access"
              value={settings.roleAccess}
              onChange={() => toggleSetting("roleAccess")}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

/* ---------------------------------------
  REUSABLE TOGGLE ROW
--------------------------------------- */
function SettingRow({ label, value, onChange }) {
  return (
    <div className="setting-row">
      <span>{label}</span>
      <label className="switch">
        <input type="checkbox" checked={value} onChange={onChange} />
        <span className="slider"></span>
      </label>
    </div>
  );
}