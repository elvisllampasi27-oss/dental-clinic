CREATE TABLE IF NOT EXISTS activity_log (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT,
  usuario_email VARCHAR(100),
  rol VARCHAR(50),
  accion VARCHAR(50) NOT NULL,
  modulo VARCHAR(50) NOT NULL,
  descripcion TEXT,
  ip VARCHAR(45),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL
);