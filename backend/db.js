// backend/db.js - Module kết nối Cơ sở dữ liệu MySQL (Connection Pool)
const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'doraemonpet_db',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
});

// Kiểm tra kết nối khi khởi động
(async () => {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Kết nối Cơ sở dữ liệu MySQL (doraemonpet_db) thành công!');
    connection.release();
  } catch (error) {
    console.error('❌ Lỗi kết nối CSDL MySQL:', error.message);
    console.error('👉 Hãy kiểm tra XAMPP / MySQL service đã bật và đã chạy script doraemonpet_database.sql chưa nhé!');
  }
})();

module.exports = pool;
