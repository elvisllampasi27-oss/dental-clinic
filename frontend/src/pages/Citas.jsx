import { useEffect, useState, useCallback } from "react";
import api from "../api/axios";
import { useToast, Toast } from "../components/Toast";
import ConfirmDialog from "../components/ConfirmDialog";

// ─── constantes ────────────────────────────────────────────────────────────────
const HORA_INICIO = 8; // 08:00
const HORA_FIN = 20; // 20:00
const HORAS = HORA_FIN - HORA_INICIO; // 12 franjas de 1h

const empty = {
  paciente_id: "",
  dentista_id: "",
  fecha: "",
  hora: "",
  motivo: "",
  notas: "",
  duracion: 1,
};

const estadoColors = {
  pendiente: { bg: "#fef9c3", color: "#854d0e" },
  confirmada: { bg: "#dcfce7", color: "#166534" },
  completada: { bg: "#dbeafe", color: "#1e40af" },
  cancelada: { bg: "#fee2e2", color: "#991b1b" },
};

const bloqueColors = {
  pendiente: { bg: "#bfdbfe", color: "#1e40af", border: "#93c5fd" },
  confirmada: { bg: "#bbf7d0", color: "#166534", border: "#86efac" },
  completada: { bg: "#ddd6fe", color: "#5b21b6", border: "#c4b5fd" },
  cancelada: { bg: "#fecaca", color: "#991b1b", border: "#fca5a5" },
};

const DIAS_CORTO = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

// ─── helpers ───────────────────────────────────────────────────────────────────
function getLunesDeSemana(offset = 0) {
  const hoy = new Date();
  const dow = hoy.getDay();
  const diffLunes = dow === 0 ? -6 : 1 - dow;
  const lunes = new Date(hoy);
  lunes.setDate(hoy.getDate() + diffLunes + offset * 7);
  lunes.setHours(0, 0, 0, 0);
  return lunes;
}

function fechaStr(d) {
  return d.toISOString().split("T")[0];
}

function formatLabel(lunes) {
  const domingo = new Date(lunes);
  domingo.setDate(lunes.getDate() + 6);
  const opts = { day: "2-digit", month: "short" };
  return (
    lunes.toLocaleDateString("es-PE", opts) +
    " — " +
    domingo.toLocaleDateString("es-PE", opts) +
    " " +
    domingo.getFullYear()
  );
}

function horaAMinutos(hora) {
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + (m || 0);
}

// ─── componente HorarioSemanal ─────────────────────────────────────────────────
function HorarioSemanal({ onNuevaCita }) {
  const [semanaOffset, setSemanaOffset] = useState(0);
  const [citasSemana, setCitasSemana] = useState([]);
  const [cargando, setCargando] = useState(false);

  const lunes = getLunesDeSemana(semanaOffset);
  const diasFechas = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(lunes);
    d.setDate(lunes.getDate() + i);
    return fechaStr(d);
  });
  const domingo = diasFechas[6];

  const cargarSemana = useCallback(async () => {
    setCargando(true);
    try {
      const r = await api.get(
        `/citas?fechaInicio=${diasFechas[0]}&fechaFin=${domingo}`,
      );
      setCitasSemana(r.data.data || []);
    } catch {
      setCitasSemana([]);
    } finally {
      setCargando(false);
    }
  }, [diasFechas[0], domingo]);

  useEffect(() => {
    cargarSemana();
  }, [cargarSemana]);

  const hoy = fechaStr(new Date());
  const horas = Array.from({ length: HORAS }, (_, i) => HORA_INICIO + i);

  return (
    <div style={sH.wrap}>
      {/* Navegación de semana */}
      <div style={sH.nav}>
        <button style={sH.btnNav} onClick={() => setSemanaOffset((o) => o - 1)}>
          ← Semana anterior
        </button>
        <span style={sH.navLabel}>{formatLabel(lunes)}</span>
        <button style={sH.btnNav} onClick={() => setSemanaOffset((o) => o + 1)}>
          Semana siguiente →
        </button>
        <button style={sH.btnRefresh} onClick={cargarSemana} title="Actualizar">
          🔄
        </button>
      </div>

      {cargando && <div style={sH.loading}>Cargando horario...</div>}

      {/* Grilla */}
      <div style={sH.gridWrap}>
        {/* Columna de horas */}
        <div style={sH.horasCol}>
          <div style={sH.horasHeader} />
          {horas.map((h) => (
            <div key={h} style={sH.horaLabel}>
              {String(h).padStart(2, "0")}:00
            </div>
          ))}
        </div>

        {/* Columnas de días */}
        <div style={{ ...sH.diasWrap, gridTemplateColumns: `repeat(7, 1fr)` }}>
          {diasFechas.map((fecha, colIdx) => {
            const d = new Date(lunes);
            d.setDate(lunes.getDate() + colIdx);
            const esHoy = fecha === hoy;

            const citasDia = citasSemana.filter((c) => {
              const f = c.fecha?.split("T")[0];
              return f === fecha;
            });

            return (
              <div key={fecha} style={sH.diaCol}>
                {/* Cabecera del día */}
                <div
                  style={{
                    ...sH.diaHeader,
                    background: esHoy ? "#eff6ff" : "#f8fafc",
                  }}
                >
                  <div style={sH.diaNombre}>{DIAS_CORTO[colIdx]}</div>
                  <div
                    style={{
                      ...sH.diaNumero,
                      ...(esHoy
                        ? {
                            background: "#2563eb",
                            color: "#fff",
                            borderRadius: "50%",
                            width: 30,
                            height: 30,
                          }
                        : {}),
                    }}
                  >
                    {d.getDate()}
                  </div>
                </div>

                {/* Celdas de hora + bloques de citas */}
                <div style={sH.diaBody}>
                  {horas.map((h) => (
                    <div
                      key={h}
                      style={{
                        ...sH.celda,
                        background: esHoy
                          ? "rgba(37,99,235,0.02)"
                          : "transparent",
                      }}
                    />
                  ))}

                  {/* Bloques de citas posicionados absolutamente */}
                  {citasDia.map((cita) => {
                    const minCita = horaAMinutos(cita.hora);
                    const minInicio = HORA_INICIO * 60;
                    if (minCita < minInicio || minCita >= HORA_FIN * 60)
                      return null;

                    const topPx = ((minCita - minInicio) / 60) * 60;
                    const durH = cita.duracion || 1;
                    const altPx = durH * 60 - 4;
                    const col =
                      bloqueColors[cita.estado] || bloqueColors.pendiente;

                    return (
                      <div
                        key={cita.id}
                        style={{
                          ...sH.bloque,
                          top: topPx,
                          height: altPx,
                          background: col.bg,
                          color: col.color,
                          borderLeft: `4px solid ${col.border}`,
                        }}
                        title={`${cita.paciente_nombre} ${cita.paciente_apellido} · ${cita.hora} · ${durH}h · ${cita.motivo || ""}`}
                      >
                        <div style={sH.bloqueHora}>
                          {cita.hora?.slice(0, 5)} · {durH}h
                        </div>
                        <div style={sH.bloquePaciente}>
                          {cita.paciente_nombre} {cita.paciente_apellido}
                        </div>
                        {durH >= 2 && (
                          <div style={sH.bloqueMotivo}>
                            {cita.motivo || "—"}
                          </div>
                        )}
                        {durH >= 2 && (
                          <div style={sH.bloqueDr}>
                            Dr/a. {cita.dentista_nombre}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Leyenda */}
      <div style={sH.leyenda}>
        {Object.entries(bloqueColors).map(([estado, col]) => (
          <div key={estado} style={sH.leyendaItem}>
            <span
              style={{
                ...sH.leyendaDot,
                background: col.bg,
                borderLeft: `4px solid ${col.border}`,
              }}
            />
            <span
              style={{
                color: "#64748b",
                fontSize: 12,
                fontWeight: 600,
                textTransform: "capitalize",
              }}
            >
              {estado}
            </span>
          </div>
        ))}
        <div style={sH.leyendaItem}>
          <span style={{ ...sH.leyendaDot, background: "#e0f2fe" }} />
          <span style={{ color: "#64748b", fontSize: 12, fontWeight: 600 }}>
            1h = 60px altura
          </span>
        </div>
      </div>
    </div>
  );
}

// ─── estilos del horario ───────────────────────────────────────────────────────
const CELDA_H = 60; // px por hora

const sH = {
  wrap: { marginTop: 0 },
  nav: {
    display: "flex",
    alignItems: "center",
    gap: 14,
    marginBottom: 16,
    flexWrap: "wrap",
  },
  btnNav: {
    padding: "8px 18px",
    background: "#3b82f6",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    cursor: "pointer",
    fontWeight: 700,
    fontSize: 13,
  },
  btnRefresh: {
    padding: "8px 12px",
    background: "#f1f5f9",
    border: "none",
    borderRadius: 8,
    cursor: "pointer",
    fontSize: 16,
  },
  navLabel: {
    flex: 1,
    textAlign: "center",
    fontWeight: 700,
    fontSize: 15,
    color: "#0f172a",
  },
  loading: {
    textAlign: "center",
    padding: "20px",
    color: "#94a3b8",
    fontSize: 14,
  },
  gridWrap: {
    display: "flex",
    background: "#fff",
    border: "1px solid #e2e8f0",
    borderRadius: 12,
    overflow: "auto",
    boxShadow: "0 1px 3px rgba(0,0,0,0.07)",
  },
  horasCol: {
    width: 56,
    flexShrink: 0,
    borderRight: "1px solid #e2e8f0",
  },
  horasHeader: {
    height: 52,
    borderBottom: "2px solid #e2e8f0",
  },
  horaLabel: {
    height: CELDA_H,
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "center",
    paddingTop: 4,
    fontSize: 10,
    color: "#94a3b8",
    fontWeight: 600,
    borderTop: "1px solid #f1f5f9",
  },
  diasWrap: {
    flex: 1,
    display: "grid",
    minWidth: 0,
  },
  diaCol: {
    borderRight: "1px solid #f1f5f9",
    minWidth: 110,
  },
  diaHeader: {
    height: 52,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    borderBottom: "2px solid #e2e8f0",
    gap: 2,
  },
  diaNombre: {
    fontSize: 10,
    fontWeight: 700,
    color: "#94a3b8",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  diaNumero: {
    fontSize: 18,
    fontWeight: 800,
    color: "#0f172a",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  diaBody: {
    position: "relative",
  },
  celda: {
    height: CELDA_H,
    borderBottom: "1px solid #f1f5f9",
  },
  bloque: {
    position: "absolute",
    left: 3,
    right: 3,
    borderRadius: 7,
    padding: "4px 6px",
    overflow: "hidden",
    cursor: "default",
    boxShadow: "0 2px 6px rgba(0,0,0,0.10)",
    zIndex: 1,
    transition: "transform 0.15s, box-shadow 0.15s",
  },
  bloqueHora: { fontSize: 9, opacity: 0.75, marginBottom: 2, fontWeight: 600 },
  bloquePaciente: { fontSize: 11, fontWeight: 700, lineHeight: 1.3 },
  bloqueMotivo: {
    fontSize: 10,
    opacity: 0.7,
    marginTop: 2,
    overflow: "hidden",
    whiteSpace: "nowrap",
    textOverflow: "ellipsis",
  },
  bloqueDr: { fontSize: 10, opacity: 0.65, marginTop: 1, fontStyle: "italic" },
  leyenda: {
    display: "flex",
    flexWrap: "wrap",
    gap: 16,
    marginTop: 14,
    alignItems: "center",
  },
  leyendaItem: { display: "flex", alignItems: "center", gap: 6 },
  leyendaDot: {
    width: 18,
    height: 14,
    borderRadius: 4,
    display: "inline-block",
    border: "1px solid rgba(0,0,0,0.07)",
  },
};

// ─── componente principal Citas ────────────────────────────────────────────────
export default function Citas() {
  const [citas, setCitas] = useState([]);
  const [pacientes, setPacientes] = useState([]);
  const [dentistas, setDentistas] = useState([]);
  const [form, setForm] = useState(empty);
  const [showForm, setShowForm] = useState(false);
  const [filtroFecha, setFiltroFecha] = useState("");
  const [confirmId, setConfirmId] = useState(null);
  const [vistaActiva, setVistaActiva] = useState("tabla"); // "tabla" | "horario"
  const { toasts, remove, toast } = useToast();

  const load = () => {
    const url = filtroFecha ? `/citas?fecha=${filtroFecha}` : "/citas";
    api.get(url).then((r) => setCitas(r.data.data));
  };

  useEffect(() => {
    api.get("/pacientes").then((r) => setPacientes(r.data.data));
    api.get("/dentistas").then((r) => setDentistas(r.data.data));
  }, []);

  useEffect(() => {
    load();
  }, [filtroFecha]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/citas", form);
      toast.success("Cita registrada");
      setForm(empty);
      setShowForm(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Error al guardar");
    }
  };

  const handleEstado = async (id, estado) => {
    try {
      await api.patch(`/citas/${id}/estado`, { estado });
      toast.info(`Estado actualizado: ${estado}`);
      load();
    } catch {
      toast.error("Error al actualizar estado");
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/citas/${confirmId}`);
      toast.success("Cita eliminada");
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
          message="Esta acción eliminará la cita permanentemente."
          onConfirm={handleDelete}
          onCancel={() => setConfirmId(null)}
        />
      )}

      {/* ── Cabecera ── */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Citas</h1>
          <p style={styles.subtitle}>{citas.length} citas encontradas</p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button
            style={
              vistaActiva === "tabla" ? styles.btnPrimary : styles.btnSecondary
            }
            onClick={() => setVistaActiva("tabla")}
          >
            📋 Tabla
          </button>
          <button
            style={
              vistaActiva === "horario"
                ? styles.btnPrimary
                : styles.btnSecondary
            }
            onClick={() => setVistaActiva("horario")}
          >
            📅 Horario semanal
          </button>
          <button
            style={styles.btnPrimary}
            onClick={() => {
              setForm(empty);
              setShowForm(true);
            }}
          >
            + Nueva cita
          </button>
        </div>
      </div>

      {/* ── Formulario nueva cita ── */}
      {showForm && (
        <div style={styles.formCard}>
          <h3 style={styles.formTitle}>Nueva cita</h3>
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
                <option value="">Seleccionar paciente</option>
                {pacientes.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre} {p.apellido} — {p.dni}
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
                <option value="">Seleccionar dentista</option>
                {dentistas.map((d) => (
                  <option key={d.id} value={d.id}>
                    Dr. {d.nombre} {d.apellido}
                  </option>
                ))}
              </select>
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Fecha *</label>
              <input
                type="date"
                required
                value={form.fecha}
                onChange={(e) => setForm({ ...form, fecha: e.target.value })}
                style={styles.input}
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Hora *</label>
              <input
                type="time"
                required
                value={form.hora}
                onChange={(e) => setForm({ ...form, hora: e.target.value })}
                style={styles.input}
              />
            </div>

            {/* NUEVO: duración */}
            <div style={styles.field}>
              <label style={styles.label}>Duración de la atención</label>
              <select
                value={form.duracion}
                onChange={(e) =>
                  setForm({ ...form, duracion: Number(e.target.value) })
                }
                style={styles.input}
              >
                <option value={1}>1 hora</option>
                <option value={2}>2 horas</option>
                <option value={3}>3 horas</option>
                <option value={4}>4 horas</option>
              </select>
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Motivo</label>
              <input
                value={form.motivo}
                onChange={(e) => setForm({ ...form, motivo: e.target.value })}
                style={styles.input}
                placeholder="Motivo de la consulta"
              />
            </div>

            <div style={{ ...styles.field, gridColumn: "1 / -1" }}>
              <label style={styles.label}>Notas</label>
              <textarea
                value={form.notas}
                onChange={(e) => setForm({ ...form, notas: e.target.value })}
                style={{
                  ...styles.input,
                  resize: "vertical",
                  minHeight: "70px",
                }}
                placeholder="Notas adicionales"
              />
            </div>

            <div style={{ gridColumn: "1 / -1", display: "flex", gap: "12px" }}>
              <button type="submit" style={styles.btnPrimary}>
                Registrar cita
              </button>
              <button
                type="button"
                style={styles.btnSecondary}
                onClick={() => {
                  setShowForm(false);
                  setForm(empty);
                }}
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── Vista: HORARIO SEMANAL ── */}
      {vistaActiva === "horario" && (
        <div style={styles.seccionCard}>
          <div style={styles.seccionHeader}>
            <h2 style={styles.seccionTitle}>
              📅 Horario semanal de atenciones
            </h2>
            <p style={styles.seccionSub}>
              Cada bloque representa una cita. La altura refleja la duración (1
              bloque = 1 hora).
            </p>
          </div>
          <HorarioSemanal />
        </div>
      )}

      {/* ── Vista: TABLA ── */}
      {vistaActiva === "tabla" && (
        <>
          <div style={styles.filters}>
            <div style={styles.field}>
              <label style={styles.label}>Filtrar por fecha</label>
              <input
                type="date"
                value={filtroFecha}
                onChange={(e) => setFiltroFecha(e.target.value)}
                style={styles.input}
              />
            </div>
            {filtroFecha && (
              <button
                style={{ ...styles.btnSecondary, alignSelf: "flex-end" }}
                onClick={() => setFiltroFecha("")}
              >
                Limpiar filtro
              </button>
            )}
          </div>

          <div style={styles.tableWrap}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#f8fafc" }}>
                  {[
                    "Paciente",
                    "Dentista",
                    "Fecha",
                    "Hora",
                    "Duración",
                    "Motivo",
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
                {citas.map((c) => {
                  const ec = estadoColors[c.estado] || estadoColors.pendiente;
                  return (
                    <tr key={c.id} style={styles.tr}>
                      <td style={styles.td}>
                        <strong>
                          {c.paciente_nombre} {c.paciente_apellido}
                        </strong>
                      </td>
                      <td style={styles.td}>
                        Dr. {c.dentista_nombre} {c.dentista_apellido}
                      </td>
                      <td style={styles.td}>{c.fecha?.split("T")[0]}</td>
                      <td style={styles.td}>{c.hora?.slice(0, 5)}</td>
                      <td style={styles.td}>
                        <span style={styles.durBadge}>{c.duracion || 1}h</span>
                      </td>
                      <td style={styles.td}>{c.motivo || "—"}</td>
                      <td style={styles.td}>
                        <select
                          value={c.estado}
                          onChange={(e) => handleEstado(c.id, e.target.value)}
                          style={{
                            ...styles.badge,
                            background: ec.bg,
                            color: ec.color,
                            border: "none",
                            cursor: "pointer",
                            borderRadius: "20px",
                            padding: "4px 10px",
                            fontWeight: "600",
                            fontSize: "12px",
                          }}
                        >
                          {[
                            "pendiente",
                            "confirmada",
                            "completada",
                            "cancelada",
                          ].map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td style={styles.td}>
                        <button
                          style={styles.btnDelete}
                          onClick={() => setConfirmId(c.id)}
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {citas.length === 0 && (
                  <tr>
                    <td
                      colSpan="8"
                      style={{
                        textAlign: "center",
                        padding: "40px",
                        color: "#94a3b8",
                      }}
                    >
                      No hay citas registradas
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

// ─── estilos generales ─────────────────────────────────────────────────────────
const styles = {
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "24px",
    flexWrap: "wrap",
    gap: 12,
  },
  title: { fontSize: "28px", fontWeight: "700", color: "#0f172a" },
  subtitle: { color: "#64748b", marginTop: "4px" },
  filters: {
    display: "flex",
    gap: "16px",
    alignItems: "flex-end",
    marginBottom: "20px",
  },
  seccionCard: {
    background: "#fff",
    borderRadius: 12,
    padding: "24px",
    marginBottom: "24px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
  },
  seccionHeader: { marginBottom: 20 },
  seccionTitle: {
    fontSize: 20,
    fontWeight: 700,
    color: "#0f172a",
    marginBottom: 4,
  },
  seccionSub: { fontSize: 13, color: "#64748b" },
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
  form: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "16px" },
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
  badge: { display: "inline-block" },
  durBadge: {
    background: "#f0fdf4",
    color: "#166534",
    borderRadius: 20,
    padding: "3px 10px",
    fontWeight: 700,
    fontSize: 12,
    border: "1px solid #bbf7d0",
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
