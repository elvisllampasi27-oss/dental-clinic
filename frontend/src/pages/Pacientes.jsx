import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useToast, Toast } from "../components/Toast";
import ConfirmDialog from "../components/ConfirmDialog";

const empty = {
  nombre: "",
  apellido: "",
  dni: "",
  telefono: "",
  email: "",
  fecha_nacimiento: "",
  direccion: "",
};

export default function Pacientes() {
  const [pacientes, setPacientes] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [confirmId, setConfirmId] = useState(null);
  const { toasts, remove, toast } = useToast();

  const load = () =>
    api.get("/pacientes").then((r) => setPacientes(r.data.data));
  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await api.put(`/pacientes/${editId}`, form);
        toast.success("Paciente actualizado");
      } else {
        await api.post("/pacientes", form);
        toast.success("Paciente registrado");
      }
      setForm(empty);
      setEditId(null);
      setShowForm(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Error al guardar");
    }
  };

  const handleEdit = (p) => {
    setForm({
      nombre: p.nombre,
      apellido: p.apellido,
      dni: p.dni,
      telefono: p.telefono || "",
      email: p.email || "",
      fecha_nacimiento: p.fecha_nacimiento?.split("T")[0] || "",
      direccion: p.direccion || "",
    });
    setEditId(p.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/pacientes/${confirmId}`);
      toast.success("Paciente eliminado");
      setConfirmId(null);
      load();
    } catch {
      toast.error("No se pudo eliminar");
    }
  };

  const navigate = useNavigate();

  const filtered = pacientes.filter((p) =>
    `${p.nombre} ${p.apellido} ${p.dni}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  return (
    <>
      <Toast toasts={toasts} remove={remove} />
      {confirmId && (
        <ConfirmDialog
          message="Esta acción eliminará el paciente permanentemente."
          onConfirm={handleDelete}
          onCancel={() => setConfirmId(null)}
        />
      )}
      <div>
        <div style={styles.header}>
          <div>
            <h1 style={styles.title}>Pacientes</h1>
            <p style={styles.subtitle}>
              {pacientes.length} pacientes registrados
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
            + Nuevo paciente
          </button>
        </div>

        <input
          placeholder="Buscar por nombre o DNI..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={styles.search}
        />

        {showForm && (
          <div style={styles.formCard}>
            <h3 style={styles.formTitle}>
              {editId ? "Editar paciente" : "Nuevo paciente"}
            </h3>
            <form onSubmit={handleSubmit} style={styles.form}>
              {[
                ["nombre", "Nombre", "text", true],
                ["apellido", "Apellido", "text", true],
                ["dni", "DNI", "text", true],
                ["telefono", "Teléfono", "text", false],
                ["email", "Email", "email", false],
                ["fecha_nacimiento", "Fecha nacimiento", "date", false],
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
                      setForm({ ...form, [field]: e.target.value })
                    }
                    style={styles.input}
                  />
                </div>
              ))}
              <div style={{ ...styles.field, gridColumn: "1 / -1" }}>
                <label style={styles.label}>Dirección</label>
                <input
                  value={form.direccion}
                  onChange={(e) =>
                    setForm({ ...form, direccion: e.target.value })
                  }
                  style={styles.input}
                />
              </div>
              <div
                style={{ gridColumn: "1 / -1", display: "flex", gap: "12px" }}
              >
                <button type="submit" style={styles.btnPrimary}>
                  {editId ? "Guardar cambios" : "Registrar paciente"}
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

        <div style={styles.table}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#f8fafc" }}>
                {[
                  "Nombre completo",
                  "DNI",
                  "Teléfono",
                  "Email",
                  "Acciones",
                ].map((h) => (
                  <th key={h} style={styles.th}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} style={styles.tr}>
                  <td style={styles.td}>
                    <strong>
                      {p.nombre} {p.apellido}
                    </strong>
                  </td>
                  <td style={styles.td}>{p.dni}</td>
                  <td style={styles.td}>{p.telefono || "—"}</td>
                  <td style={styles.td}>{p.email || "—"}</td>
                  <td style={styles.td}>
                    <button
                      style={styles.btnHistorial}
                      onClick={() => navigate(`/pacientes/${p.id}/historial`)}
                    >
                      Historial
                    </button>
                    <button
                      style={styles.btnEdit}
                      onClick={() => handleEdit(p)}
                    >
                      Editar
                    </button>
                    <button
                      style={styles.btnDelete}
                      onClick={() => setConfirmId(p.id)}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan="5"
                    style={{
                      textAlign: "center",
                      padding: "40px",
                      color: "#94a3b8",
                    }}
                  >
                    No hay pacientes registrados
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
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
  search: {
    width: "100%",
    padding: "10px 16px",
    borderRadius: "8px",
    border: "1px solid #e2e8f0",
    marginBottom: "20px",
    fontSize: "14px",
    outline: "none",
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
  table: {
    background: "#fff",
    borderRadius: "12px",
    overflow: "hidden",
    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
  },
  th: {
    padding: "14px 16px",
    textAlign: "left",
    fontSize: "13px",
    fontWeight: "600",
    color: "#374151",
    borderBottom: "1px solid #e2e8f0",
  },
  tr: { borderBottom: "1px solid #f1f5f9" },
  td: { padding: "14px 16px", fontSize: "14px", color: "#374151" },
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
  btnHistorial: {
    padding: "6px 14px",
    background: "#f0fdf4",
    color: "#16a34a",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "13px",
    marginRight: "8px",
  },
  btnEdit: {
    padding: "6px 14px",
    background: "#eff6ff",
    color: "#3b82f6",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "13px",
    marginRight: "8px",
  },
  btnDelete: {
    padding: "6px 14px",
    background: "#fef2f2",
    color: "#ef4444",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "13px",
  },
};
