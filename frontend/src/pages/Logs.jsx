import { useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const moduloColors = {
  pacientes: { bg: "#eff6ff", color: "#1d4ed8" },
  citas: { bg: "#f0fdf4", color: "#15803d" },
  tratamientos: { bg: "#fdf4ff", color: "#7e22ce" },
  pagos: { bg: "#f0fdf4", color: "#15803d" },
  dentistas: { bg: "#fff7ed", color: "#c2410c" },
  usuarios: { bg: "#fef2f2", color: "#b91c1c" },
  auth: { bg: "#f8fafc", color: "#475569" },
};

const accionIcons = {
  CREAR: "✅",
  EDITAR: "✏️",
  ELIMINAR: "🗑️",
  ESTADO: "🔄",
  LOGIN: "🔐",
};

export default function Logs() {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filtroModulo, setFiltroModulo] = useState("");
  const [filtroRol, setFiltroRol] = useState("");
  const [offset, setOffset] = useState(0);
  const { esAdmin } = useAuth();
  const limit = 20;

  const load = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit, offset });
      if (filtroModulo) params.append("modulo", filtroModulo);
      if (filtroRol) params.append("rol", filtroRol);
      const r = await api.get(`/logs?${params}`);
      setLogs(r.data.data);
      setTotal(r.data.total);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [filtroModulo, filtroRol, offset]);

  const formatFecha = (iso) => {
    if (!iso) return "—";
    const d = new Date(iso);
    return (
      d.toLocaleDateString("es-PE") +
      " " +
      d.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" })
    );
  };

  return (
    <div>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>
            {esAdmin() ? "Log de actividad" : "Mi actividad"}
          </h1>
          <p style={styles.subtitle}>{total} registros encontrados</p>
        </div>
      </div>

      <div style={styles.filters}>
        <div style={styles.field}>
          <label style={styles.label}>Módulo</label>
          <select
            value={filtroModulo}
            onChange={(e) => {
              setFiltroModulo(e.target.value);
              setOffset(0);
            }}
            style={styles.input}
          >
            <option value="">Todos</option>
            {[
              "pacientes",
              "citas",
              "tratamientos",
              "pagos",
              "dentistas",
              "usuarios",
              "auth",
            ].map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
        {esAdmin() && (
          <div style={styles.field}>
            <label style={styles.label}>Rol</label>
            <select
              value={filtroRol}
              onChange={(e) => {
                setFiltroRol(e.target.value);
                setOffset(0);
              }}
              style={styles.input}
            >
              <option value="">Todos</option>
              <option value="admin">Admin</option>
              <option value="doctor">Doctor</option>
              <option value="personal">Personal</option>
            </select>
          </div>
        )}
        <button
          style={{ ...styles.btnSecondary, alignSelf: "flex-end" }}
          onClick={() => {
            setFiltroModulo("");
            setFiltroRol("");
            setOffset(0);
          }}
        >
          Limpiar
        </button>
      </div>

      <div style={styles.tableWrap}>
        {loading ? (
          <div style={styles.empty}>Cargando...</div>
        ) : logs.length === 0 ? (
          <div style={styles.empty}>📋 Sin actividad registrada</div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#f8fafc" }}>
                {[
                  "Fecha",
                  "Usuario",
                  "Rol",
                  "Módulo",
                  "Acción",
                  "Descripción",
                ].map((h) => (
                  <th key={h} style={styles.th}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {logs.map((l) => {
                const mc = moduloColors[l.modulo] || {
                  bg: "#f8fafc",
                  color: "#475569",
                };
                return (
                  <tr key={l.id} style={styles.tr}>
                    <td style={styles.td}>{formatFecha(l.created_at)}</td>
                    <td style={styles.td}>{l.usuario_email || "—"}</td>
                    <td style={styles.td}>
                      <span style={styles.rolChip}>{l.rol}</span>
                    </td>
                    <td style={styles.td}>
                      <span
                        style={{
                          ...styles.chip,
                          background: mc.bg,
                          color: mc.color,
                        }}
                      >
                        {l.modulo}
                      </span>
                    </td>
                    <td style={styles.td}>
                      {accionIcons[l.accion] || "•"} {l.accion}
                    </td>
                    <td
                      style={{
                        ...styles.td,
                        color: "#64748b",
                        maxWidth: "260px",
                      }}
                    >
                      {l.descripcion}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {total > limit && (
        <div style={styles.pagination}>
          <button
            style={styles.btnSecondary}
            disabled={offset === 0}
            onClick={() => setOffset(Math.max(0, offset - limit))}
          >
            ← Anterior
          </button>
          <span style={{ fontSize: "14px", color: "#64748b" }}>
            {offset + 1} – {Math.min(offset + limit, total)} de {total}
          </span>
          <button
            style={styles.btnSecondary}
            disabled={offset + limit >= total}
            onClick={() => setOffset(offset + limit)}
          >
            Siguiente →
          </button>
        </div>
      )}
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
  title: { fontSize: "28px", fontWeight: "700", color: "#0f172a" },
  subtitle: { color: "#64748b", marginTop: "4px" },
  filters: {
    display: "flex",
    gap: "16px",
    alignItems: "flex-end",
    marginBottom: "20px",
  },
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
  td: { padding: "12px 16px", fontSize: "13px", color: "#374151" },
  chip: {
    display: "inline-block",
    padding: "3px 10px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "600",
  },
  rolChip: {
    display: "inline-block",
    padding: "3px 10px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "600",
    background: "#f1f5f9",
    color: "#475569",
    textTransform: "capitalize",
  },
  empty: {
    padding: "60px",
    textAlign: "center",
    color: "#94a3b8",
    fontSize: "15px",
  },
  pagination: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: "16px",
    marginTop: "20px",
  },
  btnSecondary: {
    padding: "8px 16px",
    background: "#f1f5f9",
    color: "#374151",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "13px",
  },
};
