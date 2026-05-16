import { useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useToast, Toast } from "../components/Toast";

const rolInfo = {
  admin: {
    icon: "👑",
    color: "#1d4ed8",
    bg: "#eff6ff",
    label: "Administrador",
  },
  doctor: { icon: "🦷", color: "#15803d", bg: "#f0fdf4", label: "Doctor" },
  personal: { icon: "👤", color: "#b45309", bg: "#fffbeb", label: "Personal" },
};

export default function Perfil() {
  const { user, logout } = useAuth();
  const { toasts, remove, toast } = useToast();
  const [form, setForm] = useState({
    password_actual: "",
    password_nuevo: "",
    confirmar: "",
  });
  const [loading, setLoading] = useState(false);

  const ri = rolInfo[user?.rol] || rolInfo.personal;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password_nuevo !== form.confirmar)
      return toast.error("Las contraseñas nuevas no coinciden");
    if (form.password_nuevo.length < 6)
      return toast.error("La contraseña debe tener al menos 6 caracteres");
    setLoading(true);
    try {
      await api.put("/auth/change-password", {
        password_actual: form.password_actual,
        password_nuevo: form.password_nuevo,
      });
      toast.success("Contraseña actualizada correctamente");
      setForm({ password_actual: "", password_nuevo: "", confirmar: "" });
    } catch (err) {
      toast.error(err.response?.data?.message || "Error al actualizar");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Toast toasts={toasts} remove={remove} />
      <div style={{ maxWidth: "600px" }}>
        <h1 style={styles.title}>Mi perfil</h1>
        <p style={styles.subtitle}>Información de tu cuenta</p>

        {/* Info del usuario */}
        <div style={styles.card}>
          <div style={styles.cardTop}>
            <div
              style={{ ...styles.avatar, background: ri.bg, color: ri.color }}
            >
              {ri.icon}
            </div>
            <div>
              <p style={styles.email}>{user?.email}</p>
              <span
                style={{
                  ...styles.rolBadge,
                  background: ri.bg,
                  color: ri.color,
                }}
              >
                {ri.label}
              </span>
            </div>
          </div>
        </div>

        {/* Cambiar contraseña */}
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>Cambiar contraseña</h2>
          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.field}>
              <label style={styles.label}>Contraseña actual *</label>
              <input
                type="password"
                required
                value={form.password_actual}
                onChange={(e) =>
                  setForm({ ...form, password_actual: e.target.value })
                }
                style={styles.input}
                placeholder="••••••••"
              />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Nueva contraseña *</label>
              <input
                type="password"
                required
                value={form.password_nuevo}
                onChange={(e) =>
                  setForm({ ...form, password_nuevo: e.target.value })
                }
                style={styles.input}
                placeholder="••••••••"
              />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Confirmar nueva contraseña *</label>
              <input
                type="password"
                required
                value={form.confirmar}
                onChange={(e) =>
                  setForm({ ...form, confirmar: e.target.value })
                }
                style={styles.input}
                placeholder="••••••••"
              />
            </div>
            <button
              type="submit"
              style={{ ...styles.btnPrimary, opacity: loading ? 0.7 : 1 }}
              disabled={loading}
            >
              {loading ? "Actualizando..." : "Actualizar contraseña"}
            </button>
          </form>
        </div>

        {/* Cerrar sesión */}
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>Sesión</h2>
          <p
            style={{ color: "#64748b", fontSize: "14px", marginBottom: "16px" }}
          >
            Cierra tu sesión en este dispositivo.
          </p>
          <button style={styles.btnDanger} onClick={logout}>
            Cerrar sesión
          </button>
        </div>
      </div>
    </>
  );
}

const styles = {
  title: {
    fontSize: "28px",
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: "4px",
  },
  subtitle: { color: "#64748b", marginBottom: "28px" },
  card: {
    background: "#fff",
    borderRadius: "12px",
    padding: "24px",
    marginBottom: "20px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
  },
  cardTop: { display: "flex", alignItems: "center", gap: "16px" },
  cardTitle: {
    fontSize: "16px",
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: "20px",
  },
  avatar: {
    width: "56px",
    height: "56px",
    borderRadius: "14px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "26px",
    flexShrink: 0,
  },
  email: {
    fontSize: "16px",
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: "6px",
  },
  rolBadge: {
    display: "inline-block",
    padding: "4px 12px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "600",
  },
  form: { display: "flex", flexDirection: "column", gap: "16px" },
  field: { display: "flex", flexDirection: "column", gap: "6px" },
  label: { fontSize: "13px", fontWeight: "600", color: "#374151" },
  input: {
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid #e2e8f0",
    fontSize: "14px",
    outline: "none",
  },
  btnPrimary: {
    padding: "12px",
    background: "#3b82f6",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "14px",
  },
  btnDanger: {
    padding: "10px 20px",
    background: "#fef2f2",
    color: "#ef4444",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "14px",
  },
};
