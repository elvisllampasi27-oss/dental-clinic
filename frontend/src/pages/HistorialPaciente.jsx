import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useToast, Toast } from "../components/Toast";
import { useAuth } from "../context/AuthContext";

const estadoColorCita = {
  pendiente: { bg: "#fef9c3", color: "#854d0e" },
  confirmada: { bg: "#dcfce7", color: "#166534" },
  completada: { bg: "#dbeafe", color: "#1e40af" },
  cancelada: { bg: "#fee2e2", color: "#991b1b" },
};

const estadoColorTrat = {
  pendiente: { bg: "#fef9c3", color: "#854d0e" },
  en_proceso: { bg: "#dbeafe", color: "#1e40af" },
  completado: { bg: "#dcfce7", color: "#166534" },
};

export default function HistorialPaciente() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("citas");

  const { toast, toasts, remove } = useToast();
  const { puede } = useAuth();

  const [showPagoModal, setShowPagoModal] = useState(false);
  const [pagoTratId, setPagoTratId] = useState(null);
  const [tratSelected, setTratSelected] = useState(null);

  const [pagoForm, setPagoForm] = useState({
    monto: "",
    metodo: "efectivo",
    fecha: "",
  });

  useEffect(() => {
    api
      .get(`/pacientes/${id}/historial`)
      .then((r) => {
        setData(r.data.data);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, [id]);

  const handlePago = async (e) => {
    e.preventDefault();

    try {
      await api.post(`/tratamientos/${pagoTratId}/pagos`, pagoForm);

      toast.success("Pago registrado");

      setPagoForm({
        monto: "",
        metodo: "efectivo",
        fecha: "",
      });

      setShowPagoModal(false);
      setPagoTratId(null);
      setTratSelected(null);

      const r = await api.get(`/pacientes/${id}/historial`);
      setData(r.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || "Error al registrar pago");
    }
  };

  if (loading) return <div style={styles.loading}>Cargando historial...</div>;

  if (!data) return <div style={styles.loading}>Paciente no encontrado</div>;

  const { paciente, citas, tratamientos, pagos, resumen } = data;

  const edad = paciente.fecha_nacimiento
    ? Math.floor(
        (new Date() - new Date(paciente.fecha_nacimiento)) /
          (365.25 * 24 * 60 * 60 * 1000),
      )
    : null;

  return (
    <>
      <Toast toasts={toasts} remove={remove} />

      <div>
        <button style={styles.btnBack} onClick={() => navigate("/pacientes")}>
          ← Volver a pacientes
        </button>

        <div style={styles.pacienteCard}>
          <div style={styles.avatar}>
            {paciente.nombre[0]}
            {paciente.apellido[0]}
          </div>

          <div style={styles.pacienteInfo}>
            <h1 style={styles.pacienteNombre}>
              {paciente.nombre} {paciente.apellido}
            </h1>

            <div style={styles.pacienteMeta}>
              <span>🪪 {paciente.dni}</span>
              {paciente.telefono && <span>📞 {paciente.telefono}</span>}
              {paciente.email && <span>📧 {paciente.email}</span>}
              {edad && <span>🎂 {edad} años</span>}
              {paciente.direccion && <span>📍 {paciente.direccion}</span>}
            </div>
          </div>
        </div>

        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <span style={styles.statIcon}>📅</span>
            <div>
              <p style={styles.statVal}>{resumen.totalCitas}</p>
              <p style={styles.statLabel}>Total citas</p>
            </div>
          </div>

          <div style={styles.statCard}>
            <span style={styles.statIcon}>⏳</span>
            <div>
              <p style={{ ...styles.statVal, color: "#f59e0b" }}>
                {resumen.citasPendientes}
              </p>
              <p style={styles.statLabel}>Citas pendientes</p>
            </div>
          </div>

          <div style={styles.statCard}>
            <span style={styles.statIcon}>💊</span>
            <div>
              <p style={styles.statVal}>{resumen.totalTratamientos}</p>
              <p style={styles.statLabel}>Tratamientos</p>
            </div>
          </div>

          <div style={styles.statCard}>
            <span style={styles.statIcon}>💰</span>
            <div>
              <p style={{ ...styles.statVal, color: "#10b981" }}>
                S/ {resumen.totalCobrado.toFixed(2)}
              </p>
              <p style={styles.statLabel}>Total pagado</p>
            </div>
          </div>

          <div style={styles.statCard}>
            <span style={styles.statIcon}>📋</span>
            <div>
              <p
                style={{
                  ...styles.statVal,
                  color: resumen.totalDeuda > 0 ? "#ef4444" : "#10b981",
                }}
              >
                S/ {resumen.totalDeuda.toFixed(2)}
              </p>
              <p style={styles.statLabel}>Deuda pendiente</p>
            </div>
          </div>
        </div>

        <div style={styles.tabs}>
          {[
            { key: "citas", label: `📅 Citas (${citas.length})` },
            {
              key: "tratamientos",
              label: `💊 Tratamientos (${tratamientos.length})`,
            },
            { key: "pagos", label: `💳 Pagos (${pagos.length})` },
          ].map((t) => (
            <button
              key={t.key}
              style={{
                ...styles.tab,
                ...(tab === t.key ? styles.tabActive : {}),
              }}
              onClick={() => setTab(t.key)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === "citas" && (
          <div style={styles.tableWrap}>
            {citas.length === 0 ? (
              <div style={styles.empty}>📭 Sin citas registradas</div>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#f8fafc" }}>
                    {["Fecha", "Hora", "Dentista", "Motivo", "Estado"].map(
                      (h) => (
                        <th key={h} style={styles.th}>
                          {h}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>

                <tbody>
                  {citas.map((c) => {
                    const ec =
                      estadoColorCita[c.estado] || estadoColorCita.pendiente;

                    return (
                      <tr key={c.id} style={styles.tr}>
                        <td style={styles.td}>{c.fecha?.split("T")[0]}</td>
                        <td style={styles.td}>{c.hora?.slice(0, 5)}</td>
                        <td style={styles.td}>
                          Dr. {c.dentista_nombre} {c.dentista_apellido}
                        </td>
                        <td style={styles.td}>{c.motivo || "—"}</td>
                        <td style={styles.td}>
                          <span
                            style={{
                              ...styles.badge,
                              background: ec.bg,
                              color: ec.color,
                            }}
                          >
                            {c.estado}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {tab === "tratamientos" && (
          <div style={styles.tableWrap}>
            {tratamientos.length === 0 ? (
              <div style={styles.empty}>💊 Sin tratamientos registrados</div>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#f8fafc" }}>
                    {[
                      "Fecha",
                      "Dentista",
                      "Descripción",
                      "Costo",
                      "Pagado",
                      "Saldo",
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
                  {tratamientos.map((t) => {
                    const saldo =
                      parseFloat(t.costo) - parseFloat(t.total_pagado);

                    const et =
                      estadoColorTrat[t.estado] || estadoColorTrat.pendiente;

                    return (
                      <tr key={t.id} style={styles.tr}>
                        <td style={styles.td}>{t.fecha?.split("T")[0]}</td>

                        <td style={styles.td}>
                          Dr. {t.dentista_nombre} {t.dentista_apellido}
                        </td>

                        <td style={styles.td}>{t.descripcion}</td>

                        <td style={styles.td}>
                          S/ {parseFloat(t.costo).toFixed(2)}
                        </td>

                        <td
                          style={{
                            ...styles.td,
                            color: "#10b981",
                            fontWeight: "600",
                          }}
                        >
                          S/ {parseFloat(t.total_pagado).toFixed(2)}
                        </td>

                        <td
                          style={{
                            ...styles.td,
                            color: saldo > 0 ? "#ef4444" : "#10b981",
                            fontWeight: "600",
                          }}
                        >
                          S/ {saldo.toFixed(2)}
                        </td>

                        <td style={styles.td}>
                          <span
                            style={{
                              ...styles.badge,
                              background: et.bg,
                              color: et.color,
                            }}
                          >
                            {t.estado.replace("_", " ")}
                          </span>
                        </td>

                        <td style={styles.td}>
                          {saldo > 0 && puede("pagos") && (
                            <button
                              style={styles.btnPago}
                              onClick={() => {
                                setPagoTratId(t.id);
                                setTratSelected(t);
                                setPagoForm({
                                  monto: "",
                                  metodo: "efectivo",
                                  fecha: "",
                                });
                                setShowPagoModal(true);
                              }}
                            >
                              💳 Pagar
                            </button>
                          )}

                          {saldo <= 0 && (
                            <span style={styles.pagadoBadge}>✅ Pagado</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {tab === "pagos" && (
          <div style={styles.tableWrap}>
            {pagos.length === 0 ? (
              <div style={styles.empty}>💳 Sin pagos registrados</div>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#f8fafc" }}>
                    {["Fecha", "Tratamiento", "Monto", "Método"].map((h) => (
                      <th key={h} style={styles.th}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {pagos.map((p) => (
                    <tr key={p.id} style={styles.tr}>
                      <td style={styles.td}>{p.fecha?.split("T")[0]}</td>

                      <td style={styles.td}>{p.tratamiento_desc}</td>

                      <td
                        style={{
                          ...styles.td,
                          color: "#10b981",
                          fontWeight: "700",
                        }}
                      >
                        S/ {parseFloat(p.monto).toFixed(2)}
                      </td>

                      <td style={styles.td}>
                        <span style={styles.metodoBadge}>
                          {p.metodo === "efectivo"
                            ? "💵"
                            : p.metodo === "tarjeta"
                              ? "💳"
                              : "🏦"}{" "}
                          {p.metodo}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>

      {showPagoModal && tratSelected && (
        <div
          style={stylesModal.overlay}
          onClick={() => setShowPagoModal(false)}
        >
          <div style={stylesModal.modal} onClick={(e) => e.stopPropagation()}>
            <div style={stylesModal.header}>
              <h3 style={stylesModal.title}>Registrar pago</h3>

              <button
                style={stylesModal.close}
                onClick={() => setShowPagoModal(false)}
              >
                ✕
              </button>
            </div>

            <div style={stylesModal.body}>
              <div style={stylesModal.info}>
                <p style={stylesModal.infoLabel}>Tratamiento</p>
                <p style={stylesModal.infoVal}>{tratSelected.descripcion}</p>
              </div>

              <div style={stylesModal.montos}>
                <div style={stylesModal.montoBox}>
                  <span style={stylesModal.montoLabel}>Costo</span>
                  <span style={stylesModal.montoVal}>
                    S/ {parseFloat(tratSelected.costo).toFixed(2)}
                  </span>
                </div>

                <div style={stylesModal.montoBox}>
                  <span style={stylesModal.montoLabel}>Pagado</span>
                  <span style={{ ...stylesModal.montoVal, color: "#10b981" }}>
                    S/ {parseFloat(tratSelected.total_pagado).toFixed(2)}
                  </span>
                </div>

                <div style={stylesModal.montoBox}>
                  <span style={stylesModal.montoLabel}>Saldo</span>
                  <span style={{ ...stylesModal.montoVal, color: "#ef4444" }}>
                    S/{" "}
                    {(
                      parseFloat(tratSelected.costo) -
                      parseFloat(tratSelected.total_pagado)
                    ).toFixed(2)}
                  </span>
                </div>
              </div>

              <form
                onSubmit={handlePago}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "14px",
                }}
              >
                <div style={styles.field}>
                  <label style={styles.label}>Monto (S/) *</label>
                  <input
                    type="number"
                    required
                    min="0.01"
                    step="0.01"
                    max={
                      parseFloat(tratSelected.costo) -
                      parseFloat(tratSelected.total_pagado)
                    }
                    value={pagoForm.monto}
                    onChange={(e) =>
                      setPagoForm({ ...pagoForm, monto: e.target.value })
                    }
                    style={styles.input}
                    placeholder="0.00"
                  />
                </div>

                <div style={styles.field}>
                  <label style={styles.label}>Método de pago</label>
                  <select
                    value={pagoForm.metodo}
                    onChange={(e) =>
                      setPagoForm({ ...pagoForm, metodo: e.target.value })
                    }
                    style={styles.input}
                  >
                    <option value="efectivo">💵 Efectivo</option>
                    <option value="tarjeta">💳 Tarjeta</option>
                    <option value="transferencia">🏦 Transferencia</option>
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

                <div style={{ display: "flex", gap: "10px" }}>
                  <button
                    type="submit"
                    style={{
                      ...styles.btnBack,
                      background: "#3b82f6",
                      color: "#fff",
                      border: "none",
                      marginBottom: 0,
                    }}
                  >
                    Registrar pago
                  </button>

                  <button
                    type="button"
                    style={{ ...styles.btnBack, marginBottom: 0 }}
                    onClick={() => setShowPagoModal(false)}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

const styles = {
  loading: {
    padding: "60px",
    textAlign: "center",
    color: "#94a3b8",
    fontSize: "16px",
  },
  btnBack: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    padding: "8px 16px",
    background: "#f1f5f9",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "14px",
    color: "#374151",
    marginBottom: "24px",
  },
  pacienteCard: {
    background: "#fff",
    borderRadius: "16px",
    padding: "24px",
    marginBottom: "24px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
    display: "flex",
    gap: "20px",
    alignItems: "center",
  },
  avatar: {
    width: "72px",
    height: "72px",
    borderRadius: "50%",
    background: "#3b82f6",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "26px",
    fontWeight: "700",
    flexShrink: 0,
  },
  pacienteInfo: { flex: 1 },
  pacienteNombre: {
    fontSize: "24px",
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: "8px",
  },
  pacienteMeta: {
    display: "flex",
    flexWrap: "wrap",
    gap: "16px",
    color: "#64748b",
    fontSize: "14px",
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
    gap: "16px",
    marginBottom: "24px",
  },
  statCard: {
    background: "#fff",
    borderRadius: "12px",
    padding: "16px 20px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },
  statIcon: { fontSize: "28px" },
  statVal: {
    fontSize: "22px",
    fontWeight: "700",
    color: "#0f172a",
    margin: 0,
  },
  statLabel: {
    fontSize: "12px",
    color: "#94a3b8",
    fontWeight: "500",
    marginTop: "2px",
    marginBottom: 0,
  },
  tabs: {
    display: "flex",
    gap: "8px",
    marginBottom: "16px",
  },
  tab: {
    padding: "10px 20px",
    background: "#f1f5f9",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "14px",
    color: "#64748b",
  },
  tabActive: {
    background: "#3b82f6",
    color: "#fff",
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
  tr: {
    borderBottom: "1px solid #f1f5f9",
  },
  td: {
    padding: "14px 16px",
    fontSize: "14px",
    color: "#374151",
  },
  badge: {
    display: "inline-block",
    padding: "4px 12px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "600",
    textTransform: "capitalize",
  },
  metodoBadge: {
    display: "inline-block",
    padding: "4px 12px",
    background: "#f1f5f9",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "600",
    textTransform: "capitalize",
    color: "#374151",
  },
  empty: {
    padding: "60px",
    textAlign: "center",
    color: "#94a3b8",
    fontSize: "15px",
  },
  btnPago: {
    padding: "6px 14px",
    background: "#f0fdf4",
    color: "#16a34a",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "13px",
  },
  pagadoBadge: {
    display: "inline-block",
    padding: "4px 10px",
    background: "#f0fdf4",
    color: "#16a34a",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "600",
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
};

const stylesModal = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.45)",
    zIndex: 1000,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
  },
  modal: {
    background: "#fff",
    borderRadius: "16px",
    width: "100%",
    maxWidth: "460px",
    boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "20px 24px",
    borderBottom: "1px solid #e2e8f0",
  },
  title: {
    fontSize: "18px",
    fontWeight: "700",
    color: "#0f172a",
    margin: 0,
  },
  close: {
    background: "none",
    border: "none",
    cursor: "pointer",
    fontSize: "18px",
    color: "#94a3b8",
  },
  body: {
    padding: "24px",
  },
  info: {
    marginBottom: "16px",
    padding: "12px",
    background: "#f8fafc",
    borderRadius: "8px",
  },
  infoLabel: {
    fontSize: "11px",
    color: "#94a3b8",
    fontWeight: "600",
    marginBottom: "4px",
  },
  infoVal: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#0f172a",
    margin: 0,
  },
  montos: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr",
    gap: "8px",
    marginBottom: "20px",
  },
  montoBox: {
    background: "#f8fafc",
    borderRadius: "8px",
    padding: "10px",
    textAlign: "center",
  },
  montoLabel: {
    display: "block",
    fontSize: "11px",
    color: "#94a3b8",
    fontWeight: "600",
    marginBottom: "4px",
  },
  montoVal: {
    fontSize: "14px",
    fontWeight: "700",
    color: "#0f172a",
  },
};
