import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const allLinks = [
  { to: "/", icon: "🏠", label: "Dashboard", permiso: "dashboard" },
  { to: "/pacientes", icon: "👥", label: "Pacientes", permiso: "pacientes" },
  { to: "/dentistas", icon: "🦷", label: "Dentistas", permiso: "dentistas" },
  {
    to: "/dentistas",
    icon: "🦷",
    label: "Dentistas",
    permiso: "dentistas_ver",
  },
  { to: "/citas", icon: "📅", label: "Citas", permiso: "citas" },
  {
    to: "/tratamientos",
    icon: "💊",
    label: "Tratamientos",
    permiso: "tratamientos",
  },
  { to: "/usuarios", icon: "👤", label: "Usuarios", permiso: "usuarios" },
  { to: "/logs", icon: "📋", label: "Actividad", permiso: "logs" },
  { to: "/logs", icon: "📋", label: "Mi actividad", permiso: "logs_ver" },
  { to: "/perfil", icon: "⚙️", label: "Mi perfil", permiso: "perfil" },
];

const rolColors = {
  admin: { bg: "#3b82f6", label: "Admin" },
  doctor: { bg: "#10b981", label: "Doctor" },
  personal: { bg: "#f59e0b", label: "Personal" },
};

export default function Sidebar() {
  const { puede, user } = useAuth();
  const rc = rolColors[user?.rol] || rolColors.personal;

  // Deduplica links visibles (dentistas aparece dos veces en allLinks)
  const seen = new Set();
  const links = allLinks.filter((l) => {
    if (!puede(l.permiso)) return false;
    if (seen.has(l.to + l.label)) return false;
    seen.add(l.to + l.label);
    return true;
  });

  return (
    <aside style={styles.sidebar}>
      <div style={styles.logo}>
        <span style={styles.logoIcon}>🦷</span>
        <span style={styles.logoText}>DentalCare</span>
      </div>

      <div style={styles.rolBadge}>
        <span style={{ ...styles.rolDot, background: rc.bg }} />
        <span style={styles.rolLabel}>{rc.label}</span>
      </div>

      <nav style={{ flex: 1 }}>
        {links.map((link) => (
          <NavLink
            key={link.permiso}
            to={link.to}
            end={link.to === "/"}
            style={({ isActive }) => ({
              ...styles.link,
              background: isActive ? "#3b82f6" : "transparent",
              color: isActive ? "#fff" : "#94a3b8",
            })}
          >
            <span style={styles.icon}>{link.icon}</span>
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

const styles = {
  sidebar: {
    width: "240px",
    minHeight: "100vh",
    background: "#0f172a",
    display: "flex",
    flexDirection: "column",
    padding: "24px 16px",
    position: "fixed",
    top: 0,
    left: 0,
  },
  logo: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginBottom: "16px",
    padding: "0 8px",
  },
  logoIcon: { fontSize: "28px" },
  logoText: { color: "#fff", fontSize: "20px", fontWeight: "700" },
  rolBadge: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "8px 12px",
    background: "rgba(255,255,255,0.06)",
    borderRadius: "8px",
    marginBottom: "24px",
  },
  rolDot: { width: "8px", height: "8px", borderRadius: "50%", flexShrink: 0 },
  rolLabel: {
    color: "#cbd5e1",
    fontSize: "13px",
    fontWeight: "600",
    textTransform: "capitalize",
  },
  link: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "12px 16px",
    borderRadius: "10px",
    textDecoration: "none",
    fontSize: "15px",
    fontWeight: "500",
    marginBottom: "4px",
    transition: "all 0.2s",
  },
  icon: { fontSize: "18px" },
};
