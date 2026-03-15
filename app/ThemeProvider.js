"use client";

import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/firebase";
import { doc, getDoc } from "firebase/firestore";

export default function ThemeProvider({ children }) {
  const { currentUser } = useAuth();

  useEffect(() => {
    // Default = light mode
    document.documentElement.setAttribute("data-theme", "light");

    if (!currentUser) return;

    const applyTheme = async () => {
      try {
        const snap = await getDoc(doc(db, "users", currentUser.uid));
        const darkMode = snap.data()?.settings?.darkMode;

        if (darkMode) {
          document.documentElement.setAttribute("data-theme", "dark");
        }
      } catch (error) {
        console.error("Failed to load user theme:", error);
      }
    };

    applyTheme();
  }, [currentUser]);

  return children;
}