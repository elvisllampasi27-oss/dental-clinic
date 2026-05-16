import { useEffect, useState } from "react";

const toastColors = {
  success: { bg: "#f0fdf4", border: "#86efac", color: "#166534", icon: "✅" },
  error: { bg: "#fef2f2", border: "#fca5a5", color: "#991b1b", icon: "❌" },
  warning: { bg: "#fffbeb", border: "#fcd34d", color: "#92400e", icon: "⚠️" },
  info: { bg: "#eff6ff", border: "#93c5fd", color: "#1e40af", icon: "ℹ️" },
};

export function Toast({ toasts, remove }) {
  return (
    <div
      style={{
        position: "fixed",
        top: "20px",
        right: "20px",
        zIndex: 9999,
        display: "flex",
        flexDirection: "column",
        gap: "10px",
      }}
    >
      {toasts.map((t) => {
        const c = toastColors[t.type] || toastColors.info;
        return (
          <div
            key={t.id}
            style={{
              background: c.bg,
              border: `1px solid ${c.border}`,
              color: c.color,
              padding: "14px 18px",
              borderRadius: "10px",
              minWidth: "280px",
              maxWidth: "360px",
              boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
              display: "flex",
              alignItems: "center",
              gap: "10px",
              animation: "slideIn 0.3s ease",
            }}
          >
            <span style={{ fontSize: "18px" }}>{c.icon}</span>
            <span style={{ flex: 1, fontSize: "14px", fontWeight: "500" }}>
              {t.message}
            </span>
            <button
              onClick={() => remove(t.id)}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: c.color,
                fontSize: "16px",
                opacity: 0.6,
              }}
            >
              ✕
            </button>
          </div>
        );
      })}
      <style>{`@keyframes slideIn { from { transform: translateX(100%); opacity: 0 } to { transform: translateX(0); opacity: 1 } }`}</style>
    </div>
  );
}

export function useToast() {
  const [toasts, setToasts] = useState([]);

  const add = (message, type = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(
      () => setToasts((prev) => prev.filter((t) => t.id !== id)),
      4000,
    );
  };

  const remove = (id) => setToasts((prev) => prev.filter((t) => t.id !== id));

  return {
    toasts,
    remove,
    toast: {
      success: (msg) => add(msg, "success"),
      error: (msg) => add(msg, "error"),
      warning: (msg) => add(msg, "warning"),
      info: (msg) => add(msg, "info"),
    },
  };
}
