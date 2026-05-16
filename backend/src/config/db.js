const mysql = require("mysql2/promise");

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "dental_user",
  password: process.env.DB_PASSWORD || "dental1234",
  database: process.env.DB_NAME || "dental_clinic",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

async function testConnection() {
  try {
    const connection = await pool.getConnection();
    console.log("✅ Conectado a MySQL correctamente");
    connection.release();
  } catch (error) {
    console.error("❌ Error conectando a MySQL:", error.message);
  }
}

testConnection();

module.exports = pool;
