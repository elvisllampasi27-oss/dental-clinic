export default function StatCard({ label, value, icon, color, sub }) {
  return (
    <div style={{ ...styles.card, borderTop: `4px solid ${color}` }}>
      <div style={styles.top}>
        <div style={{ ...styles.iconBox, background: color + "18" }}>
          <span style={{ fontSize: "22px" }}>{icon}</span>
        </div>
        <span style={{ ...styles.value, color }}>{value}</span>
      </div>
      <p style={styles.label}>{label}</p>
      {sub && <p style={styles.sub}>{sub}</p>}
    </div>
  );
}

const styles = {
  card: {
    background: "#fff",
    borderRadius: "12px",
    padding: "20px 24px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
    transition: "box-shadow 0.2s",
  },
  top: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "10px",
  },
  iconBox: {
    width: "44px",
    height: "44px",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  value: { fontSize: "38px", fontWeight: "700" },
  label: { color: "#374151", fontSize: "15px", fontWeight: "600" },
  sub: { color: "#94a3b8", fontSize: "12px", marginTop: "4px" },
};
