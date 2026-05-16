import { useEffect, useState } from "react";
import api from "../api/axios";
import StatCard from "../components/StatCard";

export default function Dashboard() {
  const [stats, setStats] = useState({
    pacientes: 0,
    dentistas: 0,
    citas: 0,
    hoy: 0,
    ingresos: 0,
  });
  const [citasHoy, setCitasHoy] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const hoy = new Date().toISOString().split("T")[0];
    Promise.all([
      api.get("/pacientes"),
      api.get("/dentistas"),
      api.get("/citas"),
      api.get(`/citas?fecha=${hoy}`),
      api.get("/tratamientos/pagos"),
    ])
      .then(([p, d, c, ch, pg]) => {
        const ingresos = pg.data.data.reduce(
          (sum, x) => sum + parseFloat(x.monto),
          0,
        );
        setStats({
          pacientes: p.data.data.length,
          dentistas: d.data.data.length,
          citas: c.data.data.length,
          hoy: ch.data.data.length,
          ingresos,
        });
        setCitasHoy(ch.data.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const estadoColors = {
    pendiente: "#f59e0b",
    confirmada: "#10b981",
    completada: "#3b82f6",
    cancelada: "#ef4444",
  };

  if (loading)
    return (
      <div style={{ padding: "60px", textAlign: "center", color: "#94a3b8" }}>
        Cargando...
      </div>
    );

  return (
    <div>
      <div style={styles.titleRow}>
        <div>
          <h1 style={styles.title}>Dashboard</h1>
          <p style={styles.subtitle}>
            {new Date().toLocaleDateString("es-PE", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
      </div>

      <div style={styles.grid}>
        <StatCard
          label="Pacientes"
          value={stats.pacientes}
          icon="👥"
          color="#3b82f6"
          sub="Total registrados"
        />
        <StatCard
          label="Dentistas"
          value={stats.dentistas}
          icon="🦷"
          color="#10b981"
          sub="Personal activo"
        />
        <StatCard
          label="Citas hoy"
          value={stats.hoy}
          icon="📅"
          color="#f59e0b"
          sub="Programadas para hoy"
        />
        <StatCard
          label="Ingresos"
          value={`S/${stats.ingresos.toFixed(0)}`}
          icon="💰"
          color="#8b5cf6"
          sub="Total cobrado"
        />
      </div>

      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>Citas de hoy</h2>
        {citasHoy.length === 0 ? (
          <div style={styles.empty}>
            <span style={{ fontSize: "40px" }}>📭</span>
            <p>No hay citas programadas para hoy</p>
          </div>
        ) : (
          <div style={styles.citasList}>
            {citasHoy.map((c) => (
              <div key={c.id} style={styles.citaItem}>
                <div
                  style={{
                    ...styles.horaBox,
                    background: estadoColors[c.estado] + "18",
                    color: estadoColors[c.estado],
                  }}
                >
                  {c.hora?.slice(0, 5)}
                </div>
                <div style={styles.citaInfo}>
                  <p style={styles.citaPac}>
                    {c.paciente_nombre} {c.paciente_apellido}
                  </p>
                  <p style={styles.citaDent}>
                    Dr. {c.dentista_nombre} {c.dentista_apellido}
                  </p>
                  {c.motivo && <p style={styles.citaMotivo}>{c.motivo}</p>}
                </div>
                <span
                  style={{
                    ...styles.estadoBadge,
                    background: estadoColors[c.estado] + "18",
                    color: estadoColors[c.estado],
                  }}
                >
                  {c.estado}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  titleRow: { marginBottom: "28px" },
  title: { fontSize: "28px", fontWeight: "700", color: "#0f172a" },
  subtitle: { color: "#64748b", marginTop: "4px", textTransform: "capitalize" },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "20px",
    marginBottom: "32px",
  },
  section: {
    background: "#fff",
    borderRadius: "12px",
    padding: "24px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
  },
  sectionTitle: {
    fontSize: "18px",
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: "20px",
  },
  empty: {
    textAlign: "center",
    padding: "40px",
    color: "#94a3b8",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "12px",
  },
  citasList: { display: "flex", flexDirection: "column", gap: "12px" },
  citaItem: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    padding: "14px",
    background: "#f8fafc",
    borderRadius: "10px",
  },
  horaBox: {
    padding: "8px 14px",
    borderRadius: "8px",
    fontWeight: "700",
    fontSize: "15px",
    minWidth: "60px",
    textAlign: "center",
  },
  citaInfo: { flex: 1 },
  citaPac: { fontWeight: "700", color: "#0f172a", fontSize: "14px" },
  citaDent: { color: "#64748b", fontSize: "13px", marginTop: "2px" },
  citaMotivo: { color: "#94a3b8", fontSize: "12px", marginTop: "2px" },
  estadoBadge: {
    padding: "4px 12px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "600",
    textTransform: "capitalize",
  },
};
