import { useEffect, useState } from "react";
import api from "../api/axios";
import { useToast, Toast } from "../components/Toast";
import ConfirmDialog from "../components/ConfirmDialog";

const empty = { email: "", password: "", rol: "personal", dentista_id: "" };

const rolColors = {
  admin: { bg: "#eff6ff", color: "#1d4ed8" },
  doctor: { bg: "#f0fdf4", color: "#15803d" },
  personal: { bg: "#fffbeb", color: "#b45309" },
};

const rolIcons = { admin: "👑", doctor: "🦷", personal: "👤" };

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [dentistas, setDentistas] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [confirmId, setConfirmId] = useState(null);
  const { toasts, remove, toast } = useToast();

  const load = () =>
    api.get("/auth/usuarios").then((r) => setUsuarios(r.data.data));

  useEffect(() => {
    load();
    api.get("/dentistas").then((r) => setDentistas(r.data.data));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await api.put(`/auth/usuarios/${editId}`, {
          email: form.email,
          rol: form.rol,
          dentista_id: form.dentista_id || null,
        });
        toast.success("Usuario actualizado");
      } else {
        if (!form.password) return toast.error("La contraseña es obligatoria");
        await api.post("/auth/register", form);
        toast.success("Usuario creado");
      }
      setForm(empty);
      setEditId(null);
      setShowForm(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Error al guardar");
    }
  };

  const handleEdit = (u) => {
    setForm({
      email: u.email,
      password: "",
      rol: u.rol,
      dentista_id: u.dentista_id || "",
    });
    setEditId(u.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/auth/usuarios/${confirmId}`);
      toast.success("Usuario eliminado");
      setConfirmId(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "No se pudo eliminar");
      setConfirmId(null);
    }
  };

  return (
    <>
      <Toast toasts={toasts} remove={remove} />
      {confirmId && (
        <ConfirmDialog
          message="Esta acción eliminará el usuario permanentemente."
          onConfirm={handleDelete}
          onCancel={() => setConfirmId(null)}
        />
      )}
      <div>
        <div style={styles.header}>
          <div>
            <h1 style={styles.title}>Usuarios</h1>
            <p style={styles.subtitle}>
              {usuarios.length} usuarios registrados
            </p>
          </div>
          <button
            style={styles.btnPrimary}
            onClick={() => {
              setForm(empty);
              setEditId(null);
              setShowForm(true);
            }}
          >
            + Nuevo usuario
          </button>
        </div>

        {showForm && (
          <div style={styles.formCard}>
            <h3 style={styles.formTitle}>
              {editId ? "Editar usuario" : "Nuevo usuario"}
            </h3>
            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.field}>
                <label style={styles.label}>Email *</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  style={styles.input}
                  placeholder="usuario@dental.com"
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>
                  {editId
                    ? "Nueva contraseña (dejar vacío para no cambiar)"
                    : "Contraseña *"}
                </label>
                <input
                  type="password"
                  required={!editId}
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  style={styles.input}
                  placeholder="••••••••"
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Rol *</label>
                <select
                  required
                  value={form.rol}
                  onChange={(e) =>
                    setForm({ ...form, rol: e.target.value, dentista_id: "" })
                  }
                  style={styles.input}
                >
                  <option value="personal">👤 Personal</option>
                  <option value="doctor">🦷 Doctor</option>
                  <option value="admin">👑 Administrador</option>
                </select>
              </div>
              {form.rol === "doctor" && (
                <div style={styles.field}>
                  <label style={styles.label}>Vincular con dentista</label>
                  <select
                    value={form.dentista_id}
                    onChange={(e) =>
                      setForm({ ...form, dentista_id: e.target.value })
                    }
                    style={styles.input}
                  >
                    <option value="">Sin vincular</option>
                    {dentistas.map((d) => (
                      <option key={d.id} value={d.id}>
                        Dr. {d.nombre} {d.apellido} —{" "}
                        {d.especialidad || "General"}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div style={{ gridColumn: "1/-1", display: "flex", gap: "12px" }}>
                <button type="submit" style={styles.btnPrimary}>
                  {editId ? "Guardar cambios" : "Crear usuario"}
                </button>
                <button
                  type="button"
                  style={styles.btnSecondary}
                  onClick={() => {
                    setShowForm(false);
                    setEditId(null);
                    setForm(empty);
                  }}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        )}

        <div style={styles.grid}>
          {usuarios.map((u) => {
            const rc = rolColors[u.rol] || rolColors.personal;
            return (
              <div key={u.id} style={styles.card}>
                <div style={styles.cardTop}>
                  <div
                    style={{
                      ...styles.avatar,
                      background: rc.bg,
                      color: rc.color,
                    }}
                  >
                    {rolIcons[u.rol]}
                  </div>
                  <span
                    style={{
                      ...styles.rolBadge,
                      background: rc.bg,
                      color: rc.color,
                    }}
                  >
                    {u.rol}
                  </span>
                </div>
                <p style={styles.cardEmail}>{u.email}</p>
                {u.dentista_nombre && (
                  <p style={styles.cardSub}>
                    🦷 Dr. {u.dentista_nombre} {u.dentista_apellido}
                  </p>
                )}
                <p style={styles.cardDate}>
                  Creado: {u.created_at?.split("T")[0]}
                </p>
                <div style={styles.cardActions}>
                  <button style={styles.btnEdit} onClick={() => handleEdit(u)}>
                    Editar
                  </button>
                  <button
                    style={styles.btnDelete}
                    onClick={() => setConfirmId(u.id)}
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {usuarios.length === 0 && !showForm && (
          <div style={styles.empty}>
            <span style={{ fontSize: "40px" }}>👤</span>
            <p>No hay usuarios registrados</p>
          </div>
        )}
      </div>
    </>
  );
}

const styles = {
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "24px",
  },
  title: { fontSize: "28px", fontWeight: "700", color: "#0f172a" },
  subtitle: { color: "#64748b", marginTop: "4px" },
  formCard: {
    background: "#fff",
    borderRadius: "12px",
    padding: "24px",
    marginBottom: "24px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
  },
  formTitle: {
    fontSize: "18px",
    fontWeight: "600",
    marginBottom: "20px",
    color: "#0f172a",
  },
  form: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" },
  field: { display: "flex", flexDirection: "column", gap: "6px" },
  label: { fontSize: "13px", fontWeight: "600", color: "#374151" },
  input: {
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid #e2e8f0",
    fontSize: "14px",
    outline: "none",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
    gap: "16px",
  },
  card: {
    background: "#fff",
    borderRadius: "12px",
    padding: "20px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  cardTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "4px",
  },
  avatar: {
    width: "44px",
    height: "44px",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "22px",
  },
  rolBadge: {
    padding: "4px 12px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "600",
    textTransform: "capitalize",
  },
  cardEmail: { fontWeight: "600", color: "#0f172a", fontSize: "14px" },
  cardSub: { fontSize: "13px", color: "#64748b" },
  cardDate: { fontSize: "12px", color: "#94a3b8" },
  cardActions: { display: "flex", gap: "8px", marginTop: "8px" },
  empty: {
    textAlign: "center",
    padding: "60px",
    color: "#94a3b8",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "12px",
  },
  btnPrimary: {
    padding: "10px 20px",
    background: "#3b82f6",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "14px",
  },
  btnSecondary: {
    padding: "10px 20px",
    background: "#f1f5f9",
    color: "#374151",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "14px",
  },
  btnEdit: {
    flex: 1,
    padding: "8px",
    background: "#eff6ff",
    color: "#3b82f6",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "13px",
  },
  btnDelete: {
    flex: 1,
    padding: "8px",
    background: "#fef2f2",
    color: "#ef4444",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "13px",
  },
};
