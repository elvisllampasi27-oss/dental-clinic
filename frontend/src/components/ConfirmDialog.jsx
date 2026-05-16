export default function ConfirmDialog({ message, onConfirm, onCancel }) {
  return (
    <div style={styles.overlay}>
      <div style={styles.box}>
        <div style={styles.iconWrap}>⚠️</div>
        <h3 style={styles.title}>¿Estás seguro?</h3>
        <p style={styles.msg}>{message}</p>
        <div style={styles.actions}>
          <button style={styles.btnCancel} onClick={onCancel}>
            Cancelar
          </button>
          <button style={styles.btnConfirm} onClick={onConfirm}>
            Sí, eliminar
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.4)",
    zIndex: 1000,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  box: {
    background: "#fff",
    borderRadius: "16px",
    padding: "32px",
    maxWidth: "380px",
    width: "90%",
    textAlign: "center",
    boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
  },
  iconWrap: { fontSize: "40px", marginBottom: "12px" },
  title: {
    fontSize: "20px",
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: "8px",
  },
  msg: {
    color: "#64748b",
    fontSize: "14px",
    marginBottom: "24px",
    lineHeight: "1.5",
  },
  actions: { display: "flex", gap: "12px", justifyContent: "center" },
  btnCancel: {
    padding: "10px 24px",
    background: "#f1f5f9",
    color: "#374151",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "14px",
  },
  btnConfirm: {
    padding: "10px 24px",
    background: "#ef4444",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "14px",
  },
};
