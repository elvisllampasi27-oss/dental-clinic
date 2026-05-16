import Sidebar from "./Sidebar";
import { Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const rolColors = {
  admin: "#3b82f6",
  doctor: "#10b981",
  personal: "#f59e0b",
};

export default function Layout() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div style={{ display: "flex" }}>
      <Sidebar />
      <div
        style={{
          marginLeft: "240px",
          width: "100%",
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <header style={styles.header}>
          <div />
          <div
            style={styles.userInfo}
            onClick={() => navigate("/perfil")}
            title="Ver perfil"
          >
            <div
              style={{
                ...styles.dot,
                background: rolColors[user?.rol] || "#94a3b8",
              }}
            />
            <span style={styles.userEmail}>{user?.email}</span>
            <span style={styles.perfilLink}>⚙️</span>
          </div>
        </header>
        <main style={styles.main}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

const styles = {
  header: {
    background: "#fff",
    padding: "12px 32px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottom: "1px solid #e2e8f0",
    position: "sticky",
    top: 0,
    zIndex: 10,
  },
  userInfo: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    cursor: "pointer",
    padding: "6px 12px",
    borderRadius: "8px",
    transition: "background 0.2s",
  },
  dot: { width: "10px", height: "10px", borderRadius: "50%" },
  userEmail: { fontSize: "14px", color: "#374151", fontWeight: "500" },
  perfilLink: { fontSize: "16px" },
  main: { padding: "32px", flex: 1 },
};
