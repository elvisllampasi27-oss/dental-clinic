import { useEffect, useState } from "react";
import api from "../api/axios";
import { useToast, Toast } from "../components/Toast";
import ConfirmDialog from "../components/ConfirmDialog";
import { useAuth } from "../context/AuthContext";

const empty = {
  nombre: "",
  apellido: "",
  especialidad: "",
  telefono: "",
  email: "",
};

export default function Dentistas() {
  const { esAdmin } = useAuth();

  const [dentistas, setDentistas] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [confirmId, setConfirmId] = useState(null);
  const { toasts, remove, toast } = useToast();

  const load = () =>
    api.get("/dentistas").then((r) => setDentistas(r.data.data));

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editId) {
        await api.put(`/dentistas/${editId}`, form);
        toast.success("Dentista actualizado");
      } else {
        await api.post("/dentistas", form);
        toast.success("Dentista registrado");
      }

      setForm(empty);
      setEditId(null);
      setShowForm(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Error al guardar");
    }
  };

  const handleEdit = (d) => {
    setForm({
      nombre: d.nombre,
      apellido: d.apellido,
      especialidad: d.especialidad || "",
      telefono: d.telefono || "",
      email: d.email,
    });

    setEditId(d.id);
    setShowForm(true);
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/dentistas/${confirmId}`);
      toast.success("Dentista eliminado");
      setConfirmId(null);
      load();
    } catch {
      toast.error("No se pudo eliminar");
    }
  };

  return (
    <div>
      <Toast toasts={toasts} remove={remove} />

      {confirmId && (
        <ConfirmDialog
          message="Esta acción eliminará el dentista permanentemente."
          onConfirm={handleDelete}
          onCancel={() => setConfirmId(null)}
        />
      )}

      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Dentistas</h1>

          <p style={styles.subtitle}>
            {dentistas.length} dentistas registrados
          </p>
        </div>

        {esAdmin() && (
          <button
            style={styles.btnPrimary}
            onClick={() => {
              setForm(empty);
              setEditId(null);
              setShowForm(true);
            }}
          >
            + Nuevo dentista
          </button>
        )}
      </div>

      {showForm && esAdmin() && (
        <div style={styles.formCard}>
          <h3 style={styles.formTitle}>
            {editId ? "Editar dentista" : "Nuevo dentista"}
          </h3>

          <form onSubmit={handleSubmit} style={styles.form}>
            {[
              ["nombre", "Nombre", "text", true],
              ["apellido", "Apellido", "text", true],
              ["email", "Email", "email", true],
              ["especialidad", "Especialidad", "text", false],
              ["telefono", "Teléfono", "text", false],
            ].map(([field, label, type, req]) => (
              <div key={field} style={styles.field}>
                <label style={styles.label}>
                  {label}
                  {req && " *"}
                </label>

                <input
                  type={type}
                  required={req}
                  value={form[field]}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      [field]: e.target.value,
                    })
                  }
                  style={styles.input}
                />
              </div>
            ))}

            <div
              style={{
                gridColumn: "1 / -1",
                display: "flex",
                gap: "12px",
              }}
            >
              <button type="submit" style={styles.btnPrimary}>
                {editId ? "Guardar cambios" : "Registrar dentista"}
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
        {dentistas.map((d) => (
          <div key={d.id} style={styles.card}>
            <div style={styles.avatar}>
              {d.nombre[0]}
              {d.apellido[0]}
            </div>

            <div style={styles.cardInfo}>
              <h3 style={styles.cardName}>
                Dr. {d.nombre} {d.apellido}
              </h3>

              <span style={styles.badge}>{d.especialidad || "General"}</span>

              <p style={styles.cardDetail}>📧 {d.email}</p>

              {d.telefono && <p style={styles.cardDetail}>📞 {d.telefono}</p>}
            </div>

            <div style={styles.cardActions}>
              {esAdmin() && (
                <button style={styles.btnEdit} onClick={() => handleEdit(d)}>
                  Editar
                </button>
              )}

              {esAdmin() && (
                <button
                  style={styles.btnDelete}
                  onClick={() => setConfirmId(d.id)}
                >
                  Eliminar
                </button>
              )}

              {!esAdmin() && (
                <p
                  style={{
                    fontSize: "13px",
                    color: "#94a3b8",
                    textAlign: "center",
                    width: "100%",
                  }}
                >
                  Solo lectura
                </p>
              )}
            </div>
          </div>
        ))}

        {dentistas.length === 0 && (
          <p
            style={{
              color: "#94a3b8",
              textAlign: "center",
              padding: "40px",
              gridColumn: "1/-1",
            }}
          >
            No hay dentistas registrados
          </p>
        )}
      </div>
    </div>
  );
}

const styles = {
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "24px",
  },

  title: {
    fontSize: "28px",
    fontWeight: "700",
    color: "#0f172a",
  },

  subtitle: {
    color: "#64748b",
    marginTop: "4px",
  },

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

  form: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "16px",
  },

  field: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },

  label: {
    fontSize: "13px",
    fontWeight: "600",
    color: "#374151",
  },

  input: {
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid #e2e8f0",
    fontSize: "14px",
    outline: "none",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
    gap: "16px",
  },

  card: {
    background: "#fff",
    borderRadius: "12px",
    padding: "20px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },

  avatar: {
    width: "56px",
    height: "56px",
    borderRadius: "50%",
    background: "#3b82f6",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "20px",
    fontWeight: "700",
  },

  cardInfo: {
    flex: 1,
  },

  cardName: {
    fontSize: "16px",
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: "6px",
  },

  badge: {
    display: "inline-block",
    padding: "3px 10px",
    background: "#eff6ff",
    color: "#3b82f6",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "600",
    marginBottom: "8px",
  },

  cardDetail: {
    fontSize: "13px",
    color: "#64748b",
    marginTop: "4px",
  },

  cardActions: {
    display: "flex",
    gap: "8px",
    alignItems: "center",
    justifyContent: "center",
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
    padding: "6px",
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
    padding: "6px",
    background: "#fef2f2",
    color: "#ef4444",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "13px",
  },
};
