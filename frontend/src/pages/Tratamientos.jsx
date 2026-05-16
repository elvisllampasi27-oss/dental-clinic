import { useEffect, useState } from "react";
import api from "../api/axios";
import { useToast, Toast } from "../components/Toast";
import ConfirmDialog from "../components/ConfirmDialog";

const empty = {
  paciente_id: "",
  dentista_id: "",
  descripcion: "",
  costo: "",
  estado: "pendiente",
  fecha: "",
};
const pagoEmpty = { monto: "", metodo: "efectivo", fecha: "" };

const estadoColors = {
  pendiente: { bg: "#fef9c3", color: "#854d0e" },
  en_proceso: { bg: "#dbeafe", color: "#1e40af" },
  completado: { bg: "#dcfce7", color: "#166534" },
};

export default function Tratamientos() {
  const [tratamientos, setTratamientos] = useState([]);
  const [pacientes, setPacientes] = useState([]);
  const [dentistas, setDentistas] = useState([]);
  const [form, setForm] = useState(empty);
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState(null);
  const [detalle, setDetalle] = useState(null);
  const [pagoForm, setPagoForm] = useState(pagoEmpty);
  const [showPago, setShowPago] = useState(false);
  const [searchPac, setSearchPac] = useState("");
  const [confirmTratId, setConfirmTratId] = useState(null);
  const { toasts, remove, toast } = useToast();

  const load = () =>
    api.get("/tratamientos").then((r) => setTratamientos(r.data.data));

  useEffect(() => {
    load();
    api.get("/pacientes").then((r) => setPacientes(r.data.data));
    api.get("/dentistas").then((r) => setDentistas(r.data.data));
  }, []);

  const loadDetalle = async (id) => {
    const r = await api.get(`/tratamientos/${id}`);
    setDetalle(r.data.data);
    setSelected(id);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/tratamientos", form);
      toast.success("Tratamiento registrado");
      setForm(empty);
      setShowForm(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Error al guardar");
    }
  };

  const handleUpdate = async (id, campo, valor) => {
    const t = tratamientos.find((x) => x.id === id);
    await api.put(`/tratamientos/${id}`, {
      descripcion: t.descripcion,
      costo: t.costo,
      estado: t.estado,
      fecha: t.fecha?.split("T")[0],
      [campo]: valor,
    });
    load();
    if (selected === id) loadDetalle(id);
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/tratamientos/${confirmTratId}`);
      toast.success("Tratamiento eliminado");
      load();
      setSelected(null);
      setDetalle(null);
      setConfirmTratId(null);
    } catch (err) {
      toast.error(err.response?.data?.message || "No se pudo eliminar");
      setConfirmTratId(null);
    }
  };

  const handlePago = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/tratamientos/${selected}/pagos`, pagoForm);
      toast.success("Pago registrado");
      setPagoForm(pagoEmpty);
      setShowPago(false);
      loadDetalle(selected);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Error al registrar pago");
    }
  };

  const handleDeletePago = async (tratId, pagoId) => {
    await api.delete(`/tratamientos/${tratId}/pagos/${pagoId}`);
    loadDetalle(tratId);
    load();
  };

  const filtered = tratamientos.filter((t) =>
    `${t.paciente_nombre} ${t.paciente_apellido}`
      .toLowerCase()
      .includes(searchPac.toLowerCase()),
  );

  return (
    <>
      <Toast toasts={toasts} remove={remove} />
      {confirmTratId && (
        <ConfirmDialog
          message="Esta acción eliminará el tratamiento permanentemente."
          onConfirm={handleDelete}
          onCancel={() => setConfirmTratId(null)}
        />
      )}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: selected ? "1fr 380px" : "1fr",
          gap: "24px",
        }}
      >
        {/* Lista */}
        <div>
          <div style={styles.header}>
            <div>
              <h1 style={styles.title}>Tratamientos</h1>
              <p style={styles.subtitle}>
                {tratamientos.length} tratamientos registrados
              </p>
            </div>
            <button
              style={styles.btnPrimary}
              onClick={() => {
                setShowForm(true);
                setForm(empty);
              }}
            >
              + Nuevo tratamiento
            </button>
          </div>

          <input
            placeholder="Buscar por paciente..."
            value={searchPac}
            onChange={(e) => setSearchPac(e.target.value)}
            style={styles.search}
          />

          {showForm && (
            <div style={styles.formCard}>
              <h3 style={styles.formTitle}>Nuevo tratamiento</h3>
              <form onSubmit={handleSubmit} style={styles.form}>
                <div style={styles.field}>
                  <label style={styles.label}>Paciente *</label>
                  <select
                    required
                    value={form.paciente_id}
                    onChange={(e) =>
                      setForm({ ...form, paciente_id: e.target.value })
                    }
                    style={styles.input}
                  >
                    <option value="">Seleccionar</option>
                    {pacientes.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nombre} {p.apellido}
                      </option>
                    ))}
                  </select>
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Dentista *</label>
                  <select
                    required
                    value={form.dentista_id}
                    onChange={(e) =>
                      setForm({ ...form, dentista_id: e.target.value })
                    }
                    style={styles.input}
                  >
                    <option value="">Seleccionar</option>
                    {dentistas.map((d) => (
                      <option key={d.id} value={d.id}>
                        Dr. {d.nombre} {d.apellido}
                      </option>
                    ))}
                  </select>
                </div>
                <div style={{ ...styles.field, gridColumn: "1/-1" }}>
                  <label style={styles.label}>Descripción *</label>
                  <input
                    required
                    value={form.descripcion}
                    onChange={(e) =>
                      setForm({ ...form, descripcion: e.target.value })
                    }
                    style={styles.input}
                  />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Costo (S/) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={form.costo}
                    onChange={(e) =>
                      setForm({ ...form, costo: e.target.value })
                    }
                    style={styles.input}
                  />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Fecha *</label>
                  <input
                    type="date"
                    required
                    value={form.fecha}
                    onChange={(e) =>
                      setForm({ ...form, fecha: e.target.value })
                    }
                    style={styles.input}
                  />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Estado</label>
                  <select
                    value={form.estado}
                    onChange={(e) =>
                      setForm({ ...form, estado: e.target.value })
                    }
                    style={styles.input}
                  >
                    <option value="pendiente">Pendiente</option>
                    <option value="en_proceso">En proceso</option>
                    <option value="completado">Completado</option>
                  </select>
                </div>
                <div
                  style={{ gridColumn: "1/-1", display: "flex", gap: "12px" }}
                >
                  <button type="submit" style={styles.btnPrimary}>
                    Guardar
                  </button>
                  <button
                    type="button"
                    style={styles.btnSecondary}
                    onClick={() => setShowForm(false)}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          )}

          <div style={styles.tableWrap}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#f8fafc" }}>
                  {[
                    "Paciente",
                    "Dentista",
                    "Descripción",
                    "Costo",
                    "Estado",
                    "Acciones",
                  ].map((h) => (
                    <th key={h} style={styles.th}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((t) => {
                  const ec = estadoColors[t.estado] || estadoColors.pendiente;
                  return (
                    <tr
                      key={t.id}
                      style={{
                        ...styles.tr,
                        background: selected === t.id ? "#f0f7ff" : "#fff",
                      }}
                    >
                      <td style={styles.td}>
                        <strong>
                          {t.paciente_nombre} {t.paciente_apellido}
                        </strong>
                      </td>
                      <td style={styles.td}>
                        Dr. {t.dentista_nombre} {t.dentista_apellido}
                      </td>
                      <td style={styles.td}>{t.descripcion}</td>
                      <td style={styles.td}>
                        S/ {parseFloat(t.costo).toFixed(2)}
                      </td>
                      <td style={styles.td}>
                        <select
                          value={t.estado}
                          onChange={(e) =>
                            handleUpdate(t.id, "estado", e.target.value)
                          }
                          style={{
                            background: ec.bg,
                            color: ec.color,
                            border: "none",
                            borderRadius: "20px",
                            padding: "4px 10px",
                            fontWeight: "600",
                            fontSize: "12px",
                            cursor: "pointer",
                          }}
                        >
                          <option value="pendiente">Pendiente</option>
                          <option value="en_proceso">En proceso</option>
                          <option value="completado">Completado</option>
                        </select>
                      </td>
                      <td style={styles.td}>
                        <button
                          style={styles.btnEdit}
                          onClick={() => loadDetalle(t.id)}
                        >
                          Ver pagos
                        </button>
                        <button
                          style={styles.btnDelete}
                          onClick={() => setConfirmTratId(t.id)}
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td
                      colSpan="6"
                      style={{
                        textAlign: "center",
                        padding: "40px",
                        color: "#94a3b8",
                      }}
                    >
                      No hay tratamientos registrados
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Panel de pagos */}
        {detalle && (
          <div style={styles.panel}>
            <div style={styles.panelHeader}>
              <h3 style={styles.panelTitle}>Detalle de pagos</h3>
              <button
                style={styles.closeBtn}
                onClick={() => {
                  setSelected(null);
                  setDetalle(null);
                }}
              >
                ✕
              </button>
            </div>

            <div style={styles.panelInfo}>
              <p style={styles.panelPac}>
                {detalle.paciente_nombre} {detalle.paciente_apellido}
              </p>
              <p style={styles.panelDesc}>{detalle.descripcion}</p>
            </div>

            <div style={styles.montos}>
              <div style={styles.montoBox}>
                <span style={styles.montoLabel}>Costo total</span>
                <span style={styles.montoValor}>
                  S/ {parseFloat(detalle.costo).toFixed(2)}
                </span>
              </div>
              <div style={styles.montoBox}>
                <span style={styles.montoLabel}>Pagado</span>
                <span style={{ ...styles.montoValor, color: "#10b981" }}>
                  S/ {parseFloat(detalle.totalPagado).toFixed(2)}
                </span>
              </div>
              <div style={styles.montoBox}>
                <span style={styles.montoLabel}>Saldo</span>
                <span
                  style={{
                    ...styles.montoValor,
                    color: detalle.saldo > 0 ? "#ef4444" : "#10b981",
                  }}
                >
                  S/ {parseFloat(detalle.saldo).toFixed(2)}
                </span>
              </div>
            </div>

            {/* Barra de progreso */}
            <div style={styles.progressBar}>
              <div
                style={{
                  ...styles.progressFill,
                  width: `${Math.min((detalle.totalPagado / detalle.costo) * 100, 100)}%`,
                }}
              />
            </div>
            <p style={styles.progressLabel}>
              {Math.round((detalle.totalPagado / detalle.costo) * 100)}% pagado
            </p>

            {detalle.saldo > 0 && (
              <button
                style={{
                  ...styles.btnPrimary,
                  width: "100%",
                  marginBottom: "16px",
                }}
                onClick={() => setShowPago(!showPago)}
              >
                + Registrar pago
              </button>
            )}

            {showPago && (
              <form
                onSubmit={handlePago}
                style={{
                  ...styles.form,
                  marginBottom: "16px",
                  gridTemplateColumns: "1fr",
                }}
              >
                <div style={styles.field}>
                  <label style={styles.label}>Monto (S/) *</label>
                  <input
                    type="number"
                    required
                    min="0.01"
                    step="0.01"
                    max={detalle.saldo}
                    value={pagoForm.monto}
                    onChange={(e) =>
                      setPagoForm({ ...pagoForm, monto: e.target.value })
                    }
                    style={styles.input}
                  />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Método</label>
                  <select
                    value={pagoForm.metodo}
                    onChange={(e) =>
                      setPagoForm({ ...pagoForm, metodo: e.target.value })
                    }
                    style={styles.input}
                  >
                    <option value="efectivo">Efectivo</option>
                    <option value="tarjeta">Tarjeta</option>
                    <option value="transferencia">Transferencia</option>
                  </select>
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Fecha *</label>
                  <input
                    type="date"
                    required
                    value={pagoForm.fecha}
                    onChange={(e) =>
                      setPagoForm({ ...pagoForm, fecha: e.target.value })
                    }
                    style={styles.input}
                  />
                </div>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button type="submit" style={styles.btnPrimary}>
                    Guardar pago
                  </button>
                  <button
                    type="button"
                    style={styles.btnSecondary}
                    onClick={() => setShowPago(false)}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )}

            <h4
              style={{
                fontSize: "14px",
                fontWeight: "600",
                color: "#374151",
                marginBottom: "12px",
              }}
            >
              Historial de pagos
            </h4>
            {detalle.pagos.length === 0 ? (
              <p
                style={{
                  color: "#94a3b8",
                  fontSize: "14px",
                  textAlign: "center",
                  padding: "20px",
                }}
              >
                Sin pagos registrados
              </p>
            ) : (
              detalle.pagos.map((p) => (
                <div key={p.id} style={styles.pagoItem}>
                  <div>
                    <p style={styles.pagoMonto}>
                      S/ {parseFloat(p.monto).toFixed(2)}
                    </p>
                    <p style={styles.pagoMeta}>
                      {p.metodo} · {p.fecha?.split("T")[0]}
                    </p>
                  </div>
                  <button
                    style={styles.btnDelete}
                    onClick={() => handleDeletePago(selected, p.id)}
                  >
                    ✕
                  </button>
                </div>
              ))
            )}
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
  tableWrap: {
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
  panel: {
    background: "#fff",
    borderRadius: "12px",
    padding: "24px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
    alignSelf: "flex-start",
    position: "sticky",
    top: "80px",
  },
  panelHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "16px",
  },
  panelTitle: { fontSize: "16px", fontWeight: "700", color: "#0f172a" },
  closeBtn: {
    background: "none",
    border: "none",
    cursor: "pointer",
    fontSize: "16px",
    color: "#94a3b8",
  },
  panelInfo: {
    marginBottom: "16px",
    paddingBottom: "16px",
    borderBottom: "1px solid #f1f5f9",
  },
  panelPac: { fontWeight: "700", color: "#0f172a", fontSize: "15px" },
  panelDesc: { color: "#64748b", fontSize: "13px", marginTop: "4px" },
  montos: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr",
    gap: "8px",
    marginBottom: "16px",
  },
  montoBox: {
    background: "#f8fafc",
    borderRadius: "8px",
    padding: "12px",
    textAlign: "center",
  },
  montoLabel: {
    display: "block",
    fontSize: "11px",
    color: "#94a3b8",
    fontWeight: "600",
    marginBottom: "4px",
  },
  montoValor: { fontSize: "15px", fontWeight: "700", color: "#0f172a" },
  progressBar: {
    height: "8px",
    background: "#e2e8f0",
    borderRadius: "4px",
    overflow: "hidden",
    marginBottom: "6px",
  },
  progressFill: {
    height: "100%",
    background: "#10b981",
    borderRadius: "4px",
    transition: "width 0.3s",
  },
  progressLabel: {
    fontSize: "12px",
    color: "#64748b",
    marginBottom: "16px",
    textAlign: "right",
  },
  pagoItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "10px 12px",
    background: "#f8fafc",
    borderRadius: "8px",
    marginBottom: "8px",
  },
  pagoMonto: { fontWeight: "700", color: "#0f172a", fontSize: "14px" },
  pagoMeta: {
    fontSize: "12px",
    color: "#64748b",
    marginTop: "2px",
    textTransform: "capitalize",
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
