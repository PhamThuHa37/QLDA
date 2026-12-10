// =============================================================================
// DORAEMONPET VETERINARY CLINIC - BACKEND SERVER (PURE NODE.JS + SQLITE)
// KHÔNG CẦN CÀI XAMPP - KHÔNG CẦN CÀI THÊM PACKAGE NGOÀI (ZERO-DEPENDENCY)
// CHẠY NGAY BẰNG LỆNH: node backend/server.js
// =============================================================================

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, 'doraemonpet.db');

// =============================================================================
// 1. KHỞI TẠO CSDL SQLITE (LƯU VÀO FILE doraemonpet.db)
// =============================================================================
const db = new DatabaseSync(DB_FILE);

// Bật Foreign Keys
db.exec('PRAGMA foreign_keys = ON;');

// Tạo cấu trúc bảng chuẩn hóa 3NF
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_code TEXT UNIQUE NOT NULL,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name TEXT NOT NULL,
    phone TEXT UNIQUE NOT NULL,
    email TEXT,
    dob TEXT,
    role TEXT CHECK(role IN ('CLIENT', 'RECEPTIONIST', 'DOCTOR', 'ADMIN')) NOT NULL DEFAULT 'CLIENT',
    is_active INTEGER NOT NULL DEFAULT 1,
    is_deleted INTEGER NOT NULL DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now', 'localtime')),
    updated_at TEXT DEFAULT (datetime('now', 'localtime'))
  );

  CREATE TABLE IF NOT EXISTS doctor_profiles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    specialization TEXT NOT NULL DEFAULT 'Nội khoa & Đa khoa Thú y',
    title TEXT NOT NULL DEFAULT 'Bác Sĩ Điều Trị',
    icon TEXT NOT NULL DEFAULT '👨‍⚕️',
    experience_years INTEGER NOT NULL DEFAULT 3,
    is_on_duty INTEGER NOT NULL DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
  );

  CREATE TABLE IF NOT EXISTS pets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pet_code TEXT UNIQUE NOT NULL,
    owner_id INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    name TEXT NOT NULL,
    species TEXT NOT NULL,
    breed TEXT,
    gender TEXT DEFAULT 'UNKNOWN',
    age REAL NOT NULL DEFAULT 1.0,
    weight REAL NOT NULL DEFAULT 3.5,
    microchip_id TEXT,
    health_status TEXT CHECK(health_status IN ('STABLE', 'MONITORING', 'CRITICAL', 'RECOVERED')) NOT NULL DEFAULT 'STABLE',
    notes TEXT,
    is_deleted INTEGER NOT NULL DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
  );

  CREATE TABLE IF NOT EXISTS rooms (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    room_code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    room_type TEXT CHECK(room_type IN ('EXAM', 'DIAGNOSTIC', 'EMERGENCY', 'SURGERY', 'SPA')) NOT NULL DEFAULT 'EXAM',
    floor TEXT NOT NULL DEFAULT 'Tầng 1',
    icon TEXT NOT NULL DEFAULT '🏥',
    status TEXT CHECK(status IN ('AVAILABLE', 'MAINTENANCE')) NOT NULL DEFAULT 'AVAILABLE',
    notes TEXT,
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
  );

  CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    service_code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    price REAL NOT NULL,
    price_display TEXT NOT NULL,
    duration_minutes INTEGER NOT NULL DEFAULT 30,
    icon TEXT NOT NULL DEFAULT '🩺',
    image_url TEXT,
    description TEXT,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
  );

  CREATE TABLE IF NOT EXISTS appointments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    appointment_code TEXT UNIQUE NOT NULL,
    client_id INTEGER NOT NULL REFERENCES users(id),
    pet_id INTEGER NOT NULL REFERENCES pets(id),
    service_id INTEGER NOT NULL REFERENCES services(id),
    doctor_id INTEGER REFERENCES users(id),
    room_id INTEGER REFERENCES rooms(id),
    appointment_date TEXT NOT NULL,
    status TEXT CHECK(status IN ('PENDING', 'CONFIRMED', 'CHECKED_IN', 'IN_PROGRESS', 'EMERGENCY', 'COMPLETED', 'CANCELLED')) NOT NULL DEFAULT 'PENDING',
    priority INTEGER NOT NULL DEFAULT 2,
    is_emergency INTEGER NOT NULL DEFAULT 0,
    initial_symptoms TEXT,
    is_rated INTEGER NOT NULL DEFAULT 0,
    is_deleted INTEGER NOT NULL DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
  );

  CREATE TABLE IF NOT EXISTS medical_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    record_code TEXT UNIQUE NOT NULL,
    appointment_id INTEGER UNIQUE NOT NULL REFERENCES appointments(id),
    client_id INTEGER NOT NULL REFERENCES users(id),
    pet_id INTEGER NOT NULL REFERENCES pets(id),
    doctor_id INTEGER NOT NULL REFERENCES users(id),
    examination_date TEXT NOT NULL,
    symptoms TEXT NOT NULL,
    diagnosis TEXT NOT NULL,
    treatment_plan TEXT,
    prescription_text TEXT NOT NULL,
    doctor_advice TEXT,
    follow_up_date TEXT,
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
  );

  CREATE TABLE IF NOT EXISTS prescriptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    record_id INTEGER NOT NULL REFERENCES medical_records(id) ON DELETE CASCADE,
    medicine_name TEXT NOT NULL,
    dosage TEXT NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    unit TEXT NOT NULL DEFAULT 'Viên',
    usage_instructions TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
  );

  CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    appointment_id INTEGER REFERENCES appointments(id),
    client_id INTEGER NOT NULL REFERENCES users(id),
    reviewer_name TEXT NOT NULL,
    rating INTEGER CHECK(rating BETWEEN 1 AND 5) NOT NULL,
    comment TEXT NOT NULL,
    review_date TEXT NOT NULL,
    is_approved INTEGER NOT NULL DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
  );

  CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER REFERENCES users(id),
    action_type TEXT NOT NULL,
    table_name TEXT,
    record_id INTEGER,
    description TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
  );

  CREATE TABLE IF NOT EXISTS pet_tracking_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pet_id INTEGER NOT NULL REFERENCES pets(id) ON DELETE CASCADE,
    doctor_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    health_status TEXT CHECK(health_status IN ('STABLE', 'MONITORING', 'CRITICAL', 'RECOVERED')) NOT NULL DEFAULT 'MONITORING',
    weight REAL,
    temperature REAL,
    note TEXT NOT NULL,
    logged_at TEXT DEFAULT (datetime('now', 'localtime'))
  );

  CREATE TABLE IF NOT EXISTS shop_products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    category TEXT DEFAULT 'Phụ kiện & Dinh dưỡng',
    price REAL NOT NULL DEFAULT 0,
    price_display TEXT NOT NULL,
    image_url TEXT NOT NULL,
    description TEXT,
    in_stock INTEGER NOT NULL DEFAULT 1,
    is_deleted INTEGER NOT NULL DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
  );
`);

const shopProdCols = db.prepare("PRAGMA table_info(shop_products)").all().map(c => c.name);
if (shopProdCols.length > 0 && !shopProdCols.includes('is_deleted')) {
  db.exec("ALTER TABLE shop_products ADD COLUMN is_deleted INTEGER NOT NULL DEFAULT 0;");
}

const shopSeedCount = db.prepare('SELECT COUNT(*) as cnt FROM shop_products').get().cnt;
if (shopSeedCount === 0) {
  const insertShop = db.prepare(`
    INSERT INTO shop_products (product_code, name, category, price, price_display, image_url, description, in_stock)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertShop.run(
    'SP001',
    'Hạt Dinh Dưỡng Royal Canin Kitten 2kg',
    'Thức ăn & Dinh dưỡng',
    420000,
    '420.000 VNĐ',
    'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?auto=format&fit=crop&w=800&q=80',
    'Thức ăn hạt cân bằng dinh dưỡng cho mèo con từ 4-12 tháng tuổi, hỗ trợ tiêu hóa và miễn dịch.',
    1
  );
  insertShop.run(
    'SP002',
    'Sữa Tắm Khử Mùi & Dưỡng Lông Thảo Dược 500ml',
    'Vệ sinh & Chăm sóc',
    185000,
    '185.000 VNĐ',
    'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?auto=format&fit=crop&w=800&q=80',
    'Chiết xuất yến mạch và nha đam dịu nhẹ, giúp lông mềm mượt và an toàn cho da nhạy cảm.',
    1
  );
  insertShop.run(
    'SP003',
    'Vòng Cổ Chuông Kèm Bảng Tên Inox Khắc Laser',
    'Phụ kiện & Đồ chơi',
    95000,
    '95.000 VNĐ',
    'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=800&q=80',
    'Chất liệu dù mềm bền chắc, điều chỉnh kích thước linh hoạt cho cả cún và mèo.',
    1
  );
}

// Đảm bảo nâng cấp schema an toàn cho CSDL SQLite đã tồn tại
const petCols = db.prepare("PRAGMA table_info(pets)").all().map(c => c.name);
if (!petCols.includes('health_status')) {
  db.exec("ALTER TABLE pets ADD COLUMN health_status TEXT NOT NULL DEFAULT 'STABLE';");
}
const appCols = db.prepare("PRAGMA table_info(appointments)").all().map(c => c.name);
if (!appCols.includes('room_id')) {
  db.exec("ALTER TABLE appointments ADD COLUMN room_id INTEGER REFERENCES rooms(id);");
}
const mrCols = db.prepare("PRAGMA table_info(medical_records)").all().map(c => c.name);
if (!mrCols.includes('health_status')) {
  db.exec("ALTER TABLE medical_records ADD COLUMN health_status TEXT;");
}
const appTableSql = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='appointments'").get()?.sql || '';
if (!appTableSql.includes('IN_PROGRESS')) {
  db.exec('PRAGMA foreign_keys = OFF;');
  db.exec(`
    BEGIN;
    CREATE TABLE appointments_new (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      appointment_code TEXT UNIQUE NOT NULL,
      client_id INTEGER NOT NULL REFERENCES users(id),
      pet_id INTEGER NOT NULL REFERENCES pets(id),
      service_id INTEGER NOT NULL REFERENCES services(id),
      doctor_id INTEGER REFERENCES users(id),
      room_id INTEGER REFERENCES rooms(id),
      appointment_date TEXT NOT NULL,
      status TEXT CHECK(status IN ('PENDING', 'CONFIRMED', 'CHECKED_IN', 'IN_PROGRESS', 'EMERGENCY', 'COMPLETED', 'CANCELLED')) NOT NULL DEFAULT 'PENDING',
      priority INTEGER NOT NULL DEFAULT 2,
      is_emergency INTEGER NOT NULL DEFAULT 0,
      initial_symptoms TEXT,
      is_rated INTEGER NOT NULL DEFAULT 0,
      is_deleted INTEGER NOT NULL DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now', 'localtime'))
    );
    INSERT INTO appointments_new (id, appointment_code, client_id, pet_id, service_id, doctor_id, room_id, appointment_date, status, priority, is_emergency, initial_symptoms, is_rated, is_deleted, created_at)
    SELECT id, appointment_code, client_id, pet_id, service_id, doctor_id, room_id, appointment_date, status, priority, is_emergency, initial_symptoms, is_rated, is_deleted, created_at FROM appointments;
    DROP TABLE appointments;
    ALTER TABLE appointments_new RENAME TO appointments;
    COMMIT;
  `);
  db.exec('PRAGMA foreign_keys = ON;');
}

// =============================================================================
// 2. TỰ ĐỘNG CHÈN DỮ LIỆU SEED (NẾU CHƯA CÓ)
// =============================================================================
const userCount = db.prepare('SELECT COUNT(*) as cnt FROM users').get().cnt;
if (userCount === 0) {
  console.log('🌱 Đang chèn dữ liệu khởi tạo (Seed Data) vào CSDL SQLite...');

  // 1. Services
  const insertService = db.prepare(`
    INSERT INTO services (id, service_code, name, price, price_display, duration_minutes, icon, image_url, description)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertService.run(1, 'S1', 'Khám Tổng Quát & Tầm Soát', 200000, '200.000 VNĐ', 30, '🩺', 'https://images.unsplash.com/photo-1576201836106-db1758fd1c97?auto=format&fit=crop&w=800&q=80', 'Đánh giá thể trạng toàn diện, tim phổi, tai mắt và hệ tiêu hóa.');
  insertService.run(2, 'S2', 'Tiêm Phòng Vaccine & Tẩy Giun', 350000, '350.000 VNĐ', 20, '💉', 'https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?auto=format&fit=crop&w=800&q=80', 'Vaccine 5 bệnh, 7 bệnh cho chó mèo chính hãng có tem chứng nhận.');
  insertService.run(3, 'S3', 'Siêu Âm Màu 4D & X-Quang', 450000, '450.000 VNĐ', 40, '🔬', 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=800&q=80', 'Siêu âm màu 4D, X-Quang kỹ thuật số thế hệ mới chẩn đoán chính xác.');
  insertService.run(4, 'S4', 'Phẫu Thuật Triệt Sản An Toàn', 800000, '800.000 VNĐ+', 60, '✂️', 'https://images.unsplash.com/photo-1513360371669-4adf3dd7dff8?auto=format&fit=crop&w=800&q=80', 'Mổ thẩm mỹ đường rạch nhỏ mau lành, gây mê bay hơi an toàn.');
  insertService.run(5, 'S5', 'Spa Cắt Tỉa Lông Thẩm Mỹ', 300000, '300.000 VNĐ', 60, '🛁', 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?auto=format&fit=crop&w=800&q=80', 'Tắm thủy trị liệu, vắt tuyến hôi, vệ sinh tai và cắt tỉa tạo kiểu.');
  insertService.run(6, 'S6', 'Khách Sạn & Chăm Sóc Nội Trú', 250000, '250.000 VNĐ/ngày', 1440, '🏨', 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=800&q=80', 'Phòng điều hòa 24/24 biệt lập, giám sát y tế liên tục.');

  // 2. Users
  const insertUser = db.prepare(`
    INSERT INTO users (id, user_code, username, password_hash, full_name, phone, email, dob, role)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertUser.run(1, 'C1', 'khachhang', '123', 'Nguyễn Văn Hùng', '0912345678', 'hung.nguyen@gmail.com', '1990-01-01', 'CLIENT');
  insertUser.run(2, 'C2', 'thuha', '123', 'Phạm Thu Hà', '0988776655', 'thuha.pham@gmail.com', '2003-05-15', 'CLIENT');
  insertUser.run(3, 'U2', 'letan', '123', 'Lễ Tân Yến', '0900000001', 'letan@doraemonpet.vn', '1998-08-20', 'RECEPTIONIST');
  insertUser.run(4, 'U3', 'bsvanan', '123', 'BS. Văn An', '0900000002', 'bsvanan@doraemonpet.vn', '1985-03-12', 'DOCTOR');
  insertUser.run(5, 'U5', 'bsmyduyen', '123', 'BS. Mỹ Duyên', '0900000003', 'bsmyduyen@doraemonpet.vn', '1992-11-25', 'DOCTOR');
  insertUser.run(6, 'U6', 'bshoangnam', '123', 'BS. Hoàng Nam', '0900000004', 'bshoangnam@doraemonpet.vn', '1988-06-18', 'DOCTOR');
  insertUser.run(7, 'U4', 'admin', '123', 'Admin Trưởng', '0999999999', 'admin@doraemonpet.vn', '1980-01-01', 'ADMIN');
  insertUser.run(8, 'U7', 'letan2', '123', 'Lễ Tân Minh Anh', '0900000005', 'letan2@doraemonpet.vn', '1999-04-10', 'RECEPTIONIST');
  insertUser.run(9, 'U8', 'bacsi', '123', 'BS. Ngọc Linh', '0900000006', 'bacsi@doraemonpet.vn', '1990-09-15', 'DOCTOR');

  // 3. Doctor profiles
  const insertDoc = db.prepare(`
    INSERT INTO doctor_profiles (user_id, specialization, title, icon, experience_years)
    VALUES (?, ?, ?, ?, ?)
  `);
  insertDoc.run(4, 'Nội khoa & Cấp cứu Thú nhỏ', 'Bác Sĩ CKI', '👨‍⚕️', 12);
  insertDoc.run(5, 'Dinh dưỡng & Da liễu Thú y', 'Thạc Sĩ Thú Y', '👩‍⚕️', 8);
  insertDoc.run(6, 'Chẩn đoán hình ảnh & Ngoại khoa', 'Bác Sĩ Trưởng Khoa Ngoại', '👨‍⚕️', 10);
  insertDoc.run(9, 'Tiêm phòng & Chăm sóc Nội trú', 'Bác Sĩ Điều Trị', '👩‍⚕️', 6);

  // 4. Pets
  const insertPet = db.prepare(`
    INSERT INTO pets (id, pet_code, owner_id, name, species, breed, gender, age, weight, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertPet.run(1, 'P1', 1, 'Miu Miu', 'Mèo', 'Mèo Ta Tam Thể', 'FEMALE', 2.0, 3.5, 'Bé ngoan, hơi nhát người lạ');
  insertPet.run(2, 'P2', 1, 'Bông', 'Chó', 'Poodle Trắng', 'MALE', 1.0, 5.0, 'Đã tiêm 2 mũi vaccine cơ bản');
  insertPet.run(3, 'P3', 2, 'Bơ Lạc', 'Mèo', 'Mèo Anh Lông Ngắn', 'MALE', 1.5, 4.2, 'Thích ăn gel dinh dưỡng');

  // 5. Appointments
  const insertApp = db.prepare(`
    INSERT INTO appointments (id, appointment_code, client_id, pet_id, service_id, doctor_id, room_id, appointment_date, status, priority, is_emergency, initial_symptoms, is_rated)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertApp.run(1, 'DRM-8888', 1, 1, 1, 4, 1, '2026-11-06T14:00', 'CHECKED_IN', 2, 0, 'Bé hơi mệt và bỏ ăn sáng nay', 0);
  insertApp.run(2, 'DRM-9999', 1, 2, 2, 5, 2, '2026-11-07T10:00', 'PENDING', 2, 0, 'Tiêm nhắc lại mũi 7 bệnh định kỳ', 0);
  insertApp.run(3, 'DRM-7777', 1, 1, 3, 6, 3, '2026-10-15T10:00', 'COMPLETED', 2, 0, 'Kiểm tra siêu âm tổng quát đường ruột', 1);
  insertApp.run(4, 'EMG-1024', 2, 3, 1, 4, 4, '2026-11-06T15:00', 'EMERGENCY', 1, 1, '🚨 CẤP CỨU: Bé nôn mửa liên tục và khó thở', 0);

  // 6. Medical record
  const insertMR = db.prepare(`
    INSERT INTO medical_records (id, record_code, appointment_id, client_id, pet_id, doctor_id, examination_date, symptoms, diagnosis, treatment_plan, prescription_text, doctor_advice, follow_up_date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertMR.run(
    1, 'DRM-7777', 3, 1, 1, 4, '2026-10-15',
    'Hắt hơi nhiều, chảy nước mũi trong, thân nhiệt 39.2°C, bỏ ăn 1 bữa.',
    'Viêm hô hấp trên thể nhẹ do thay đổi thời tiết',
    'Làm ấm cơ thể, vệ sinh mũi họng, bổ sung dung dịch điện giải và vitamin C.',
    '1. Siro kháng viêm PetHeal (5ml x 2 lần/ngày, sau ăn)\n2. Men vi sinh hỗ trợ tiêu hóa ProbioVet (1 gói/ngày)\n3. Gel dinh dưỡng Nutri-Plus (3cm x 2 lần/ngày)',
    'Kiêng tắm nước lạnh trong 1 tuần, giữ ấm chuồng nuôi và tái khám nếu sốt cao trở lại.',
    '2026-10-22'
  );

  // 7. Prescriptions
  const insertRx = db.prepare(`
    INSERT INTO prescriptions (record_id, medicine_name, dosage, quantity, unit, usage_instructions)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  insertRx.run(1, 'Siro kháng viêm PetHeal', '5ml', 1, 'Chai', 'Uống 5ml x 2 lần/ngày, sau bữa ăn');
  insertRx.run(1, 'Men vi sinh ProbioVet', '1 gói (5g)', 10, 'Gói', 'Pha với 20ml nước ấm hoặc trộn vào thức ăn 1 gói/ngày');
  insertRx.run(1, 'Gel dinh dưỡng Nutri-Plus', '120g', 1, 'Tuýp', 'Cho ăn trực tiếp 3cm x 2 lần/ngày để phục hồi sức khỏe');

  // 8. Reviews
  const insertRev = db.prepare(`
    INSERT INTO reviews (id, appointment_id, client_id, reviewer_name, rating, comment, review_date)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  insertRev.run(1, 3, 2, 'Trần Thu Hà', 5, 'Phòng khám sạch sẽ, bác sĩ mát tay. Bé Cún nhà mình đi tiêm mà không khóc tẹo nào!', '20/10/2026');
  insertRev.run(2, null, 1, 'Lý Thị Lệ', 5, 'Tuyệt vời! Dịch vụ cắt tỉa lông ở đây làm bé nhà mình trông xinh xắn hẳn ra.', '25/10/2026');
  insertRev.run(3, null, 1, 'Bùi Trọng Nam', 5, 'Bác sĩ giải thích bệnh tình rất cặn kẽ và tận tâm. Cảm ơn DoraemonPet!', '02/11/2026');

  console.log('✅ Đã nạp thành công toàn bộ dữ liệu mẫu vào CSDL SQLite!');
}

// Bảo đảm bổ sung đầy đủ tài khoản Lễ tân & Bác sĩ cho CSDL đã tồn tại (giữ nguyên Admin)
const ensureStaff = [
  { code: 'U7', username: 'letan2', pass: '123', name: 'Lễ Tân Minh Anh', phone: '0900000005', email: 'letan2@doraemonpet.vn', dob: '1999-04-10', role: 'RECEPTIONIST' },
  { code: 'U8', username: 'bacsi', pass: '123', name: 'BS. Ngọc Linh', phone: '0900000006', email: 'bacsi@doraemonpet.vn', dob: '1990-09-15', role: 'DOCTOR', spec: 'Tiêm phòng & Chăm sóc Nội trú', title: 'Bác Sĩ Điều Trị', icon: '👩‍⚕️', exp: 6 }
];
for (const st of ensureStaff) {
  const exists = db.prepare('SELECT id FROM users WHERE username = ? OR phone = ?').get(st.username, st.phone);
  if (!exists) {
    const info = db.prepare(`
      INSERT INTO users (user_code, username, password_hash, full_name, phone, email, dob, role)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(st.code, st.username, st.pass, st.name, st.phone, st.email, st.dob, st.role);
    if (st.role === 'DOCTOR') {
      db.prepare(`
        INSERT INTO doctor_profiles (user_id, specialization, title, icon, experience_years)
        VALUES (?, ?, ?, ?, ?)
      `).run(Number(info.lastInsertRowid), st.spec, st.title, st.icon, st.exp);
    }
  }
}

// Seed Rooms nếu chưa có
const roomCount = db.prepare('SELECT COUNT(*) as cnt FROM rooms').get().cnt;
if (roomCount === 0) {
  const insertRoom = db.prepare(`
    INSERT INTO rooms (id, room_code, name, room_type, floor, icon, status, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertRoom.run(1, 'R1', 'Phòng Khám 1 - Nội Khoa', 'EXAM', 'Tầng 1', '🩺', 'AVAILABLE', 'Trang bị ống nghe, máy đo huyết áp thú y');
  insertRoom.run(2, 'R2', 'Phòng Khám 2 - Tiêm & Da Liễu', 'EXAM', 'Tầng 1', '💉', 'AVAILABLE', 'Tủ lạnh bảo quản Vaccine chuẩn GSP');
  insertRoom.run(3, 'R3', 'Phòng Siêu Âm 4D & X-Quang', 'DIAGNOSTIC', 'Tầng 1', '🔬', 'AVAILABLE', 'Máy siêu âm màu 4D, X-Quang kỹ thuật số');
  insertRoom.run(4, 'R4', 'Phòng Cấp Cứu (ICU)', 'EMERGENCY', 'Tầng 1', '🚨', 'AVAILABLE', 'Bình oxy, máy thở, monitor theo dõi nhịp tim');
  insertRoom.run(5, 'R5', 'Phòng Phẫu Thuật Vô Trùng', 'SURGERY', 'Tầng 2', '✂️', 'AVAILABLE', 'Máy gây mê bay hơi, đèn mổ không bóng');
  insertRoom.run(6, 'R6', 'Phòng Spa & Nội Trú', 'SPA', 'Tầng 2', '🛁', 'AVAILABLE', 'Bồn sục thủy lực & chuồng lưu trú điều hòa');

  // Gán phòng mặc định cho các ca seed nếu chưa có
  db.prepare("UPDATE appointments SET room_id = 1 WHERE appointment_code = 'DRM-8888' AND room_id IS NULL").run();
  db.prepare("UPDATE appointments SET room_id = 2 WHERE appointment_code = 'DRM-9999' AND room_id IS NULL").run();
  db.prepare("UPDATE appointments SET room_id = 3 WHERE appointment_code = 'DRM-7777' AND room_id IS NULL").run();
  db.prepare("UPDATE appointments SET room_id = 4 WHERE appointment_code = 'EMG-1024' AND room_id IS NULL").run();
}

// Seed Pet Tracking Logs nếu chưa có
const trackCount = db.prepare('SELECT COUNT(*) as cnt FROM pet_tracking_logs').get().cnt;
if (trackCount === 0) {
  const hasPet1 = db.prepare('SELECT id FROM pets WHERE id = 1').get();
  const hasDoc4 = db.prepare('SELECT id FROM users WHERE id = 4').get();
  if (hasPet1 && hasDoc4) {
    const insertTrack = db.prepare(`
      INSERT INTO pet_tracking_logs (pet_id, doctor_id, health_status, weight, temperature, note)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    insertTrack.run(1, 4, 'MONITORING', 3.5, 38.9, 'Thân nhiệt giảm từ 39.2°C xuống 38.9°C, bé bắt đầu ăn lại được thức ăn ướt.');
    db.prepare("UPDATE pets SET health_status = 'MONITORING' WHERE id = 1").run();
    const hasPet3 = db.prepare('SELECT id FROM pets WHERE id = 3').get();
    if (hasPet3) {
      insertTrack.run(3, 4, 'CRITICAL', 4.2, 39.5, 'Đang truyền dịch và theo dõi hô hấp tại Phòng Cấp Cứu (ICU).');
      db.prepare("UPDATE pets SET health_status = 'CRITICAL' WHERE id = 3").run();
    }
  }
}

// =============================================================================
// 3. HTTP SERVER & REST API (NODE.JS THUẦN - KHÔNG CẦN EXPRESS/XAMPP)
// =============================================================================

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  });
  res.end(JSON.stringify(data));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (e) {
        reject(e);
      }
    });
  });
}

const server = http.createServer(async (req, res) => {
  // CORS Preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
    return res.end();
  }

  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;
  const method = req.method;

  try {
    // -------------------------------------------------------------------------
    // STATIC FILE SERVING: Mở thẳng giao diện DoraemonPet khi vào http://localhost:3000
    // -------------------------------------------------------------------------
    if (pathname === '/' || pathname === '/index.html') {
      const indexPath = path.join(__dirname, '..', 'index.html');
      if (fs.existsSync(indexPath)) {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        return res.end(fs.readFileSync(indexPath));
      }
    }

    // -------------------------------------------------------------------------
    // API 0: BOOTSTRAP STATE (Đồng bộ toàn bộ dữ liệu giữa Khách hàng - Lễ tân - Bác sĩ)
    // -------------------------------------------------------------------------
    if (method === 'GET' && pathname === '/api/bootstrap') {
      const services = db.prepare('SELECT * FROM services WHERE is_active = 1 ORDER BY id ASC').all();
      const clients = db.prepare("SELECT id, user_code, username, phone, email, full_name, role, dob, is_active FROM users WHERE role = 'CLIENT' AND is_deleted = 0 ORDER BY id ASC").all();
      const staff = db.prepare(`
        SELECT u.id, u.user_code, u.username, u.phone, u.email, u.full_name, u.role, u.is_active,
               dp.specialization as spec, dp.icon
        FROM users u
        LEFT JOIN doctor_profiles dp ON u.id = dp.user_id
        WHERE u.role IN ('ADMIN', 'DOCTOR', 'RECEPTIONIST') AND u.is_deleted = 0
        ORDER BY u.id ASC
      `).all();
      const pets = db.prepare('SELECT * FROM pets WHERE is_deleted = 0 ORDER BY id ASC').all();
      const rooms = db.prepare('SELECT * FROM rooms ORDER BY id ASC').all();
      const apps = db.prepare('SELECT * FROM appointments WHERE is_deleted = 0 ORDER BY id DESC').all();
      const logs = db.prepare(`
        SELECT t.*, d.full_name as doctor_name
        FROM pet_tracking_logs t
        JOIN users d ON t.doctor_id = d.id
        ORDER BY t.id DESC
      `).all();
      const records = db.prepare(`
        SELECT mr.*, d.full_name as doctor_name
        FROM medical_records mr
        JOIN users d ON mr.doctor_id = d.id
        ORDER BY mr.id DESC
      `).all();
      const reviews = db.prepare('SELECT * FROM reviews WHERE is_approved = 1 ORDER BY id ASC').all();
      const shopProducts = db.prepare('SELECT * FROM shop_products WHERE is_deleted = 0 ORDER BY id DESC').all();

      return sendJson(res, 200, {
        success: true,
        data: {
          services: services.map(s => ({
            id: String(s.id),
            code: s.service_code,
            name: s.name,
            price: s.price_display,
            icon: s.icon,
            image: s.image_url || ''
          })),
          clients: clients.map(u => ({
            id: String(u.id),
            userCode: u.user_code,
            username: u.username,
            phone: u.phone,
            email: u.email || '',
            name: u.full_name,
            role: u.role,
            dob: u.dob || '2000-01-01',
            status: u.is_active ? 'ACTIVE' : 'INACTIVE',
            isActive: Boolean(u.is_active)
          })),
          staff: staff.map(u => ({
            id: String(u.id),
            userCode: u.user_code,
            username: u.username,
            phone: u.phone,
            email: u.email || `${u.username}@doraemonpet.vn`,
            name: u.full_name,
            role: u.role,
            spec: u.spec || undefined,
            icon: u.icon || undefined,
            status: u.is_active ? 'ACTIVE' : 'INACTIVE',
            isActive: Boolean(u.is_active)
          })),
          pets: pets.map(p => ({
            id: String(p.id),
            petCode: p.pet_code,
            ownerId: String(p.owner_id),
            clientId: String(p.owner_id),
            name: p.name,
            spec: p.species,
            age: p.age,
            weight: p.weight,
            healthStatus: p.health_status || 'STABLE'
          })),
          rooms: rooms.map(r => ({
            id: String(r.id),
            code: r.room_code,
            name: r.name,
            type: r.room_type,
            floor: r.floor,
            icon: r.icon,
            status: r.status,
            notes: r.notes || ''
          })),
          apps: apps.map(a => ({
            id: String(a.id),
            code: a.appointment_code,
            clientId: String(a.client_id),
            petId: String(a.pet_id),
            serviceId: String(a.service_id),
            srv: String(a.service_id),
            doctorId: a.doctor_id ? String(a.doctor_id) : null,
            doc: a.doctor_id ? String(a.doctor_id) : '',
            roomId: a.room_id ? String(a.room_id) : null,
            status: a.status,
            date: a.appointment_date,
            note: a.initial_symptoms || '',
            rated: Boolean(a.is_rated),
            isEmergency: Boolean(a.is_emergency),
            createdAt: a.created_at
          })),
          petFollowUps: logs.map(t => ({
            id: String(t.id),
            petId: String(t.pet_id),
            doctorId: String(t.doctor_id),
            doctorName: t.doctor_name,
            healthStatus: t.health_status,
            weight: t.weight,
            temperature: t.temperature,
            note: t.note,
            createdAt: t.logged_at
          })),
          records: records.map(mr => ({
            id: String(mr.id),
            code: mr.record_code,
            clientId: String(mr.client_id),
            petId: String(mr.pet_id),
            doctorId: String(mr.doctor_id),
            doc: mr.doctor_name,
            date: mr.examination_date,
            symp: mr.symptoms,
            diag: mr.diagnosis,
            treat: mr.treatment_plan || '',
            rx: mr.prescription_text,
            follow: mr.follow_up_date || '',
            healthStatus: mr.health_status || '',
            note: mr.doctor_advice || '',
            createdAt: mr.created_at
          })),
          reviews: reviews.map(rv => ({
            id: String(rv.id),
            name: rv.reviewer_name,
            rating: rv.rating,
            text: rv.comment,
            date: rv.review_date
          })),
          shopProducts: shopProducts.map(sp => ({
            id: String(sp.id),
            code: sp.product_code,
            name: sp.name,
            category: sp.category || 'Phụ kiện & Dinh dưỡng',
            price: Number(sp.price) || 0,
            priceDisplay: sp.price_display,
            imageUrl: sp.image_url,
            description: sp.description || '',
            inStock: Boolean(sp.in_stock),
            createdAt: sp.created_at
          }))
        }
      });
    }

    // -------------------------------------------------------------------------
    // API 1: AUTHENTICATION (Đăng nhập / Đăng ký)
    // -------------------------------------------------------------------------
    if (method === 'POST' && pathname === '/api/auth/login') {
      const { username, password } = await parseBody(req);
      const loginKey = (username || '').trim();
      const rawPass = String(password ?? '');
      const trimmedPass = rawPass.trim();

      const user = db.prepare(`
        SELECT id, user_code, username, password_hash, full_name, phone, email, role, dob, is_active
        FROM users
        WHERE (LOWER(username) = LOWER(?) OR phone = ?) AND is_deleted = 0
      `).get(loginKey, loginKey);

      if (!user || (user.password_hash !== rawPass && user.password_hash !== trimmedPass)) {
        return sendJson(res, 401, { success: false, message: 'Sai tên đăng nhập hoặc mật khẩu! (Mặc định: pass 123)' });
      }
      if (!user.is_active) {
        return sendJson(res, 403, { success: false, message: '⚠️ Tài khoản của bạn đã bị tạm khóa bởi Quản trị viên!' });
      }

      return sendJson(res, 200, {
        success: true,
        message: 'Đăng nhập thành công!',
        user: {
          id: String(user.id),
          user_code: user.user_code,
          username: user.username,
          name: user.full_name,
          full_name: user.full_name,
          phone: user.phone,
          email: user.email || '',
          dob: user.dob || '2000-01-01',
          role: user.role,
          status: user.is_active ? 'ACTIVE' : 'INACTIVE',
          isActive: Boolean(user.is_active)
        }
      });
    }

    if (method === 'POST' && pathname === '/api/auth/register') {
      const { username, password, fullName, phone, dob } = await parseBody(req);
      const cleanUser = (username || '').trim().toLowerCase();
      const cleanPhone = (phone || '').trim();
      const cleanName = (fullName || '').trim();
      const cleanPass = String(password ?? '').trim();

      if (!cleanUser || !cleanPass || !cleanName || !cleanPhone) {
        return sendJson(res, 400, { success: false, message: 'Vui lòng điền đầy đủ thông tin đăng ký!' });
      }

      const exist = db.prepare('SELECT id FROM users WHERE (LOWER(username) = LOWER(?) OR phone = ?) AND is_deleted = 0').get(cleanUser, cleanPhone);
      if (exist) {
        return sendJson(res, 400, { success: false, message: 'Tên đăng nhập hoặc SĐT đã tồn tại!' });
      }

      const userCode = 'C' + Date.now().toString().slice(-4);
      const info = db.prepare(`
        INSERT INTO users (user_code, username, password_hash, full_name, phone, dob, role)
        VALUES (?, ?, ?, ?, ?, ?, 'CLIENT')
      `).run(userCode, cleanUser, cleanPass, cleanName, cleanPhone, dob || '2000-01-01');

      return sendJson(res, 201, {
        success: true,
        message: 'Đăng ký tài khoản thành công!',
        user: {
          id: String(info.lastInsertRowid),
          user_code: userCode,
          username: cleanUser,
          name: cleanName,
          full_name: cleanName,
          phone: cleanPhone,
          dob: dob || '2000-01-01',
          role: 'CLIENT',
          status: 'ACTIVE',
          isActive: true
        }
      });
    }

    // -------------------------------------------------------------------------
    // API 2: SERVICES & DOCTORS
    // -------------------------------------------------------------------------
    if (method === 'GET' && pathname === '/api/services') {
      const services = db.prepare('SELECT * FROM services WHERE is_active = 1 ORDER BY id ASC').all();
      return sendJson(res, 200, { success: true, data: services });
    }

    if (method === 'GET' && pathname === '/api/doctors') {
      const doctors = db.prepare(`
        SELECT u.id, u.user_code, u.full_name, u.phone, dp.specialization, dp.title, dp.icon, dp.experience_years, dp.is_on_duty
        FROM users u
        LEFT JOIN doctor_profiles dp ON u.id = dp.user_id
        WHERE u.role = 'DOCTOR' AND u.is_deleted = 0
      `).all();
      return sendJson(res, 200, { success: true, data: doctors });
    }

    // Lịch trống & tình trạng trực của tất cả Bác sĩ (Lễ tân dùng để phân công)
    if (method === 'GET' && pathname === '/api/doctors/availability') {
      const checkTimeParam = parsedUrl.searchParams.get('time');
      const checkTs = checkTimeParam ? new Date(checkTimeParam).getTime() : Date.now();
      const doctors = db.prepare(`
        SELECT u.id, u.user_code, u.full_name, u.phone, dp.specialization, dp.title, dp.icon, dp.is_on_duty
        FROM users u
        LEFT JOIN doctor_profiles dp ON u.id = dp.user_id
        WHERE u.role = 'DOCTOR' AND u.is_deleted = 0 AND u.is_active = 1
        ORDER BY u.id ASC
      `).all();

      const activeApps = db.prepare(`
        SELECT a.id, a.appointment_code, a.doctor_id, a.room_id, a.appointment_date, a.status,
               p.name as pet_name, r.name as room_name, r.room_code
        FROM appointments a
        LEFT JOIN pets p ON a.pet_id = p.id
        LEFT JOIN rooms r ON a.room_id = r.id
        WHERE a.status IN ('PENDING', 'CONFIRMED', 'CHECKED_IN', 'IN_PROGRESS', 'EMERGENCY') AND a.is_deleted = 0
        ORDER BY a.appointment_date ASC
      `).all();

      const data = doctors.map(doc => {
        const docApps = activeApps.filter(a => a.doctor_id === doc.id);
        const currentCase = docApps.find(a => a.status === 'IN_PROGRESS' || a.status === 'CHECKED_IN' || a.status === 'EMERGENCY') || null;
        const conflictAtTime = docApps.find(a => {
          const appTs = new Date(a.appointment_date).getTime();
          return !Number.isNaN(appTs) && Math.abs(checkTs - appTs) / (60 * 1000) < 30;
        }) || null;

        return {
          ...doc,
          is_free: !currentCase && !conflictAtTime,
          current_case: currentCase,
          conflict_at_time: conflictAtTime,
          upcoming_appointments: docApps
        };
      });

      return sendJson(res, 200, { success: true, data });
    }

    // Lịch làm việc cá nhân của Bác sĩ
    if (method === 'GET' && pathname.startsWith('/api/doctors/') && pathname.endsWith('/schedule')) {
      const doctorId = pathname.split('/')[3];
      const schedule = db.prepare(`
        SELECT a.*, p.name as pet_name, p.species as pet_species, p.health_status as pet_health_status,
               u.full_name as client_name, u.phone as client_phone,
               s.name as service_name, r.room_code, r.name as room_name
        FROM appointments a
        JOIN pets p ON a.pet_id = p.id
        JOIN users u ON a.client_id = u.id
        JOIN services s ON a.service_id = s.id
        LEFT JOIN rooms r ON a.room_id = r.id
        WHERE a.doctor_id = ? AND a.is_deleted = 0
        ORDER BY CASE WHEN a.status = 'EMERGENCY' THEN 0 WHEN a.status = 'IN_PROGRESS' THEN 1 WHEN a.status = 'CHECKED_IN' THEN 2 ELSE 3 END, a.appointment_date ASC
      `).all(doctorId);
      return sendJson(res, 200, { success: true, data: schedule });
    }

    // -------------------------------------------------------------------------
    // API 2B: ROOMS (Sơ đồ phòng trống / đang khám - Quyền Lễ Tân)
    // -------------------------------------------------------------------------
    if (method === 'GET' && pathname === '/api/rooms') {
      const rooms = db.prepare('SELECT * FROM rooms ORDER BY id ASC').all();
      const occupiedApps = db.prepare(`
        SELECT a.id, a.appointment_code, a.room_id, a.doctor_id, a.status, a.appointment_date, a.initial_symptoms,
               p.name as pet_name, p.species as pet_species,
               c.full_name as client_name, c.phone as client_phone,
               d.full_name as doctor_name, s.name as service_name
        FROM appointments a
        JOIN pets p ON a.pet_id = p.id
        JOIN users c ON a.client_id = c.id
        JOIN services s ON a.service_id = s.id
        LEFT JOIN users d ON a.doctor_id = d.id
        WHERE a.room_id IS NOT NULL AND a.status IN ('CHECKED_IN', 'IN_PROGRESS', 'EMERGENCY') AND a.is_deleted = 0
        ORDER BY a.priority ASC, a.id DESC
      `).all();

      const data = rooms.map(room => {
        const activeApp = occupiedApps.find(a => a.room_id === room.id) || null;
        let computedStatus = room.status;
        if (room.status !== 'MAINTENANCE' && activeApp) {
          computedStatus = activeApp.status === 'EMERGENCY' ? 'EMERGENCY' : 'OCCUPIED';
        }
        return {
          ...room,
          computed_status: computedStatus,
          active_appointment: activeApp
        };
      });

      return sendJson(res, 200, { success: true, data });
    }

    if (method === 'PUT' && pathname.startsWith('/api/rooms/')) {
      const id = pathname.split('/')[3];
      const { status, notes } = await parseBody(req);
      db.prepare(`
        UPDATE rooms
        SET status = COALESCE(?, status),
            notes = COALESCE(?, notes)
        WHERE id = ?
      `).run(status || null, notes ?? null, id);
      return sendJson(res, 200, { success: true, message: 'Đã cập nhật trạng thái phòng khám!' });
    }

    // -------------------------------------------------------------------------
    // API 3: PETS & DOCTOR HEALTH TRACKING
    // -------------------------------------------------------------------------
    if (method === 'GET' && pathname === '/api/pets') {
      const doctorId = parsedUrl.searchParams.get('doctorId');
      let sql = `
        SELECT DISTINCT p.*, u.full_name as owner_name, u.phone as owner_phone
        FROM pets p
        JOIN users u ON p.owner_id = u.id
      `;
      const params = [];
      if (doctorId) {
        sql += `
          WHERE p.is_deleted = 0 AND (
            EXISTS (SELECT 1 FROM appointments a WHERE a.pet_id = p.id AND a.doctor_id = ? AND a.is_deleted = 0)
            OR EXISTS (SELECT 1 FROM medical_records mr WHERE mr.pet_id = p.id AND mr.doctor_id = ?)
            OR EXISTS (SELECT 1 FROM pet_tracking_logs t WHERE t.pet_id = p.id AND t.doctor_id = ?)
          )
        `;
        params.push(doctorId, doctorId, doctorId);
      } else {
        sql += ' WHERE p.is_deleted = 0';
      }
      sql += ' ORDER BY p.id DESC';
      const pets = db.prepare(sql).all(...params);
      return sendJson(res, 200, { success: true, data: pets });
    }

    if (method === 'GET' && pathname.startsWith('/api/pets/') && pathname.endsWith('/tracking')) {
      const petId = pathname.split('/')[3];
      const logs = db.prepare(`
        SELECT t.*, d.full_name as doctor_name
        FROM pet_tracking_logs t
        JOIN users d ON t.doctor_id = d.id
        WHERE t.pet_id = ?
        ORDER BY t.id DESC
      `).all(petId);
      return sendJson(res, 200, { success: true, data: logs });
    }

    if (method === 'POST' && pathname.startsWith('/api/pets/') && pathname.endsWith('/tracking')) {
      const petId = pathname.split('/')[3];
      const { doctorId, healthStatus, weight, temperature, note } = await parseBody(req);
      if (!doctorId || !note) {
        return sendJson(res, 400, { success: false, message: 'Thiếu thông tin bác sĩ hoặc ghi chú theo dõi!' });
      }
      const statusVal = healthStatus || 'MONITORING';
      const info = db.prepare(`
        INSERT INTO pet_tracking_logs (pet_id, doctor_id, health_status, weight, temperature, note)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(petId, doctorId, statusVal, weight || null, temperature || null, note);

      db.prepare(`
        UPDATE pets
        SET health_status = ?,
            weight = COALESCE(?, weight)
        WHERE id = ?
      `).run(statusVal, weight || null, petId);

      return sendJson(res, 201, {
        success: true,
        message: 'Đã lưu nhật ký theo dõi thú cưng!',
        data: { id: Number(info.lastInsertRowid) }
      });
    }
    if (method === 'GET' && pathname === '/api/pets/my-pets') {
      const ownerId = parsedUrl.searchParams.get('ownerId');
      if (!ownerId) return sendJson(res, 400, { success: false, message: 'Thiếu ownerId!' });
      const pets = db.prepare('SELECT * FROM pets WHERE owner_id = ? AND is_deleted = 0 ORDER BY id DESC').all(ownerId);
      return sendJson(res, 200, { success: true, data: pets });
    }

    if (method === 'POST' && pathname === '/api/pets') {
      const { ownerId, name, species, breed, age, weight, notes } = await parseBody(req);
      const petCode = 'P' + Date.now().toString().slice(-4);
      const info = db.prepare(`
        INSERT INTO pets (pet_code, owner_id, name, species, breed, age, weight, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(petCode, ownerId, name, species, breed || null, age || 1, weight || 3.5, notes || null);

      return sendJson(res, 201, {
        success: true,
        message: 'Thêm bé cưng thành công!',
        data: { id: Number(info.lastInsertRowid), pet_code: petCode, name, species, weight }
      });
    }

    // -------------------------------------------------------------------------
    // API 4: THUẬT TOÁN KIỂM TRA TRÙNG LỊCH REAL-TIME (RỦI RO ĐƯỜNG GĂNG R3)
    // -------------------------------------------------------------------------
    if (method === 'POST' && pathname === '/api/appointments/check-conflict') {
      const { doctorId, appointmentDate } = await parseBody(req);
      if (!doctorId || !appointmentDate) {
        return sendJson(res, 400, { success: false, message: 'Thiếu doctorId hoặc appointmentDate!' });
      }

      // Lấy các lịch khám của Bác sĩ có trạng thái kích hoạt
      const apps = db.prepare(`
        SELECT a.id, a.appointment_code, a.appointment_date, a.status, u.full_name as doctor_name
        FROM appointments a
        JOIN users u ON a.doctor_id = u.id
        WHERE a.doctor_id = ? AND a.status IN ('PENDING', 'CONFIRMED', 'CHECKED_IN', 'IN_PROGRESS', 'EMERGENCY') AND a.is_deleted = 0
      `).all(doctorId);

      const targetTime = new Date(appointmentDate).getTime();
      let conflict = null;

      for (const a of apps) {
        const appTime = new Date(a.appointment_date).getTime();
        const diffMinutes = Math.abs(targetTime - appTime) / (60 * 1000);
        if (diffMinutes < 30) {
          conflict = a;
          break;
        }
      }

      if (conflict) {
        const conflictTime = new Date(conflict.appointment_date);
        const suggested = new Date(conflictTime.getTime() + 35 * 60 * 1000);
        suggested.setMinutes(suggested.getMinutes() - suggested.getTimezoneOffset());

        return sendJson(res, 200, {
          success: true,
          hasConflict: true,
          message: `Bác sĩ ${conflict.doctor_name} đã có lịch hẹn lúc ${conflictTime.toLocaleTimeString('vi-VN')} (${conflict.status}). Xung đột tiêu chuẩn R3 (±30 phút)!`,
          suggestedSlot: suggested.toISOString().slice(0, 16)
        });
      }

      return sendJson(res, 200, {
        success: true,
        hasConflict: false,
        message: 'Khung giờ hợp lệ và bác sĩ sẵn sàng!'
      });
    }

    // -------------------------------------------------------------------------
    // API 5: APPOINTMENTS & EMERGENCY QUEUE (Tiếp nhận Cấp cứu)
    // -------------------------------------------------------------------------
    if (method === 'POST' && pathname === '/api/appointments') {
      const { clientId, petId, serviceId, doctorId, roomId, appointmentDate, note } = await parseBody(req);
      const appCode = 'DRM-' + Math.floor(1000 + Math.random() * 9000);
      const info = db.prepare(`
        INSERT INTO appointments (appointment_code, client_id, pet_id, service_id, doctor_id, room_id, appointment_date, initial_symptoms, status, priority, is_emergency)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', 2, 0)
      `).run(appCode, clientId, petId, serviceId, doctorId || null, roomId || null, appointmentDate, note || null);

      return sendJson(res, 201, {
        success: true,
        message: 'Đặt lịch thành công!',
        data: { id: String(info.lastInsertRowid), appointment_code: appCode }
      });
    }

    if (method === 'POST' && pathname === '/api/appointments/emergency') {
      const { petName, species, clientName, clientPhone, doctorId, roomId, symptom } = await parseBody(req);

      // Tạo client vãng lai nếu chưa có
      let client = db.prepare('SELECT id FROM users WHERE phone = ?').get(clientPhone);
      let clientId = client ? client.id : null;
      if (!clientId) {
        const userCode = 'C' + Date.now().toString().slice(-4);
        const cInfo = db.prepare(`
          INSERT INTO users (user_code, username, password_hash, full_name, phone, role)
          VALUES (?, ?, '123', ?, ?, 'CLIENT')
        `).run(userCode, 'emg_' + Date.now().toString().slice(-4), clientName, clientPhone);
        clientId = Number(cInfo.lastInsertRowid);
      }

      // Tạo pet
      const petCode = 'P' + Date.now().toString().slice(-4);
      const pInfo = db.prepare(`
        INSERT INTO pets (pet_code, owner_id, name, species, weight, health_status)
        VALUES (?, ?, ?, ?, 3.0, 'CRITICAL')
      `).run(petCode, clientId, petName, species || 'Chó');
      const petId = Number(pInfo.lastInsertRowid);

      // Tạo EMG Appointment (mặc định Phòng Cấp Cứu id=4 nếu không chọn)
      const emgCode = 'EMG-' + Math.floor(1000 + Math.random() * 9000);
      const appInfo = db.prepare(`
        INSERT INTO appointments (appointment_code, client_id, pet_id, service_id, doctor_id, room_id, appointment_date, initial_symptoms, status, priority, is_emergency)
        VALUES (?, ?, ?, 1, ?, ?, datetime('now', 'localtime'), ?, 'EMERGENCY', 1, 1)
      `).run(emgCode, clientId, petId, doctorId || null, roomId || 4, symptom);

      return sendJson(res, 201, {
        success: true,
        message: 'Đã tiếp nhận ca cấp cứu (Priority 1) ghim lên đầu hàng chờ Bác sĩ!',
        data: { id: Number(appInfo.lastInsertRowid), appointment_code: emgCode }
      });
    }

    // Danh sách chờ Bác sĩ: Sắp xếp EMERGENCY lên đầu (Pin top)
    if (method === 'GET' && pathname === '/api/appointments/doctor-queue') {
      const doctorId = parsedUrl.searchParams.get('doctorId');
      let sql = `
        SELECT a.id, a.appointment_code, a.appointment_date, a.status, a.priority, a.is_emergency, a.initial_symptoms,
               a.doctor_id, a.room_id, r.room_code, r.name as room_name,
               p.name as pet_name, p.species as pet_species,
               u.full_name as client_name, u.phone as client_phone,
               s.name as service_name, d.full_name as doctor_name
        FROM appointments a
        JOIN pets p ON a.pet_id = p.id
        JOIN users u ON a.client_id = u.id
        JOIN services s ON a.service_id = s.id
        LEFT JOIN users d ON a.doctor_id = d.id
        LEFT JOIN rooms r ON a.room_id = r.id
        WHERE a.status IN ('CHECKED_IN', 'IN_PROGRESS', 'EMERGENCY') AND a.is_deleted = 0
      `;
      const params = [];
      if (doctorId) {
        sql += ' AND a.doctor_id = ?';
        params.push(doctorId);
      }
      sql += ' ORDER BY a.priority ASC, a.is_emergency DESC, a.appointment_date ASC';

      const queue = db.prepare(sql).all(...params);
      return sendJson(res, 200, { success: true, data: queue });
    }

    // Danh sách lịch hẹn lễ tân / chung (hỗ trợ lọc theo doctorId)
    if (method === 'GET' && pathname === '/api/appointments') {
      const doctorId = parsedUrl.searchParams.get('doctorId');
      let sql = `
        SELECT a.*, p.name as pet_name, p.species as pet_species,
               u.full_name as client_name, u.phone as client_phone,
               s.name as service_name, d.full_name as doctor_name,
               r.room_code, r.name as room_name
        FROM appointments a
        JOIN pets p ON a.pet_id = p.id
        JOIN users u ON a.client_id = u.id
        JOIN services s ON a.service_id = s.id
        LEFT JOIN users d ON a.doctor_id = d.id
        LEFT JOIN rooms r ON a.room_id = r.id
        WHERE a.is_deleted = 0
      `;
      const params = [];
      if (doctorId) {
        sql += ' AND a.doctor_id = ?';
        params.push(doctorId);
      }
      sql += ' ORDER BY a.id DESC';
      const apps = db.prepare(sql).all(...params);

      return sendJson(res, 200, { success: true, data: apps });
    }

    // Sắp xếp phòng & bác sĩ cho lịch hẹn (Quyền Lễ Tân)
    if (method === 'PUT' && pathname.startsWith('/api/appointments/') && pathname.endsWith('/assign')) {
      const id = pathname.split('/')[3];
      const { roomId, doctorId } = await parseBody(req);
      db.prepare(`
        UPDATE appointments
        SET room_id = ?,
            doctor_id = ?
        WHERE id = ?
      `).run(roomId || null, doctorId || null, id);
      return sendJson(res, 200, { success: true, message: 'Đã sắp xếp phòng khám & bác sĩ thành công!' });
    }

    // Cập nhật trạng thái lịch hẹn
    if (method === 'PUT' && pathname.startsWith('/api/appointments/')) {
      const id = pathname.split('/')[3];
      const { status, roomId, doctorId } = await parseBody(req);
      db.prepare(`
        UPDATE appointments
        SET status = COALESCE(?, status),
            room_id = COALESCE(?, room_id),
            doctor_id = COALESCE(?, doctor_id)
        WHERE id = ?
      `).run(status || null, roomId || null, doctorId || null, id);

      if (status === 'COMPLETED') {
        const app = db.prepare(`
          SELECT a.*, s.name as service_name
          FROM appointments a
          LEFT JOIN services s ON a.service_id = s.id
          WHERE a.id = ?
        `).get(id);
        if (app) {
          const existingRec = db.prepare('SELECT id FROM medical_records WHERE appointment_id = ?').get(app.id);
          if (!existingRec) {
            const fallbackDoc = app.doctor_id
              ? { id: app.doctor_id }
              : db.prepare("SELECT id FROM users WHERE role = 'DOCTOR' AND is_deleted = 0 ORDER BY id ASC LIMIT 1").get();
            if (fallbackDoc) {
              db.prepare(`
                INSERT INTO medical_records (record_code, appointment_id, client_id, pet_id, doctor_id, examination_date, symptoms, diagnosis, treatment_plan, prescription_text, doctor_advice)
                VALUES (?, ?, ?, ?, ?, date('now', 'localtime'), ?, ?, ?, ?, ?)
              `).run(
                app.appointment_code,
                app.id,
                app.client_id,
                app.pet_id,
                fallbackDoc.id,
                app.initial_symptoms || 'Đã tiếp nhận và thăm khám theo lịch hẹn',
                app.service_name ? `Hoàn tất dịch vụ: ${app.service_name}` : 'Đã hoàn tất thăm khám',
                app.service_name ? `Thực hiện quy trình ${app.service_name}` : 'Thăm khám & chăm sóc tại phòng khám',
                'Chưa kê đơn thuốc bổ sung (Bác sĩ có thể cập nhật chi tiết)',
                'Tự động bổ sung vào Sổ Bệnh Án khi thú cưng khám xong.'
              );
            }
          }
        }
      }

      return sendJson(res, 200, { success: true, message: 'Đã cập nhật lịch hẹn!' });
    }

    // -------------------------------------------------------------------------
    // API 6: MEDICAL RECORDS & PET PASSPORT PRINT
    // -------------------------------------------------------------------------
    if (method === 'GET' && pathname === '/api/medical-records') {
      const doctorId = parsedUrl.searchParams.get('doctorId');
      let sql = `
        SELECT mr.*, p.name as pet_name, p.species as pet_spec, p.weight as pet_weight,
               c.full_name as client_name, c.phone as client_phone,
               d.full_name as doctor_name
        FROM medical_records mr
        JOIN pets p ON mr.pet_id = p.id
        JOIN users c ON mr.client_id = c.id
        JOIN users d ON mr.doctor_id = d.id
        LEFT JOIN appointments a ON mr.appointment_id = a.id
      `;
      const params = [];
      if (doctorId) {
        sql += ' WHERE mr.doctor_id = ? OR a.doctor_id = ?';
        params.push(doctorId, doctorId);
      }
      sql += ' ORDER BY mr.id DESC';
      const records = db.prepare(sql).all(...params);

      return sendJson(res, 200, { success: true, data: records });
    }

    if (method === 'POST' && pathname === '/api/medical-records') {
      const { appointmentId, petId, newPet, doctorId, recordCode, examinationDate, symptoms, diagnosis, treatmentPlan, prescriptionText, doctorAdvice, followUpDate, healthStatus } = await parseBody(req);
      if (!doctorId || !symptoms || !diagnosis || !prescriptionText) {
        return sendJson(res, 400, { success: false, message: 'Thiếu thông tin bác sĩ, triệu chứng, chẩn đoán hoặc đơn thuốc!' });
      }

      let app = null;
      let resolvedAppId = appointmentId;

      if (resolvedAppId) {
        app = db.prepare('SELECT * FROM appointments WHERE id = ? AND is_deleted = 0').get(resolvedAppId);
        if (!app) return sendJson(res, 404, { success: false, message: 'Lịch hẹn không tồn tại!' });
        const existingRec = db.prepare('SELECT id FROM medical_records WHERE appointment_id = ?').get(resolvedAppId);
        if (existingRec) return sendJson(res, 400, { success: false, message: 'Lịch hẹn này đã có hồ sơ bệnh án!' });
      } else {
        let resolvedPetId = petId;
        if (!resolvedPetId && newPet && newPet.name && newPet.species) {
          let resolvedOwnerId = newPet.ownerId;
          if (!resolvedOwnerId) {
            const ownerName = String(newPet.newOwnerName || '').trim();
            const ownerPhone = String(newPet.newOwnerPhone || '').trim();
            if (!ownerName || !ownerPhone) {
              return sendJson(res, 400, { success: false, message: 'Vui lòng chọn chủ nuôi hoặc nhập tên & SĐT chủ nuôi cho bé mới!' });
            }
            const existClient = db.prepare('SELECT id, role FROM users WHERE phone = ? AND is_deleted = 0').get(ownerPhone);
            if (existClient) {
              resolvedOwnerId = existClient.id;
            } else {
              const userCode = 'C' + Date.now().toString().slice(-4);
              let baseUsername = ('kh' + ownerPhone.replace(/\D/g, '')).toLowerCase() || ('kh' + Date.now());
              const existUser = db.prepare('SELECT id FROM users WHERE LOWER(username) = LOWER(?)').get(baseUsername);
              if (existUser) baseUsername = baseUsername + '_' + Date.now().toString().slice(-3);
              const uInfo = db.prepare(`
                INSERT INTO users (user_code, username, password_hash, full_name, phone, dob, role)
                VALUES (?, ?, '123', ?, ?, '2000-01-01', 'CLIENT')
              `).run(userCode, baseUsername, ownerName, ownerPhone);
              resolvedOwnerId = Number(uInfo.lastInsertRowid);
            }
          }

          const petCode = 'P' + Date.now().toString().slice(-5);
          const pInfo = db.prepare(`
            INSERT INTO pets (pet_code, owner_id, name, species, age, weight, health_status)
            VALUES (?, ?, ?, ?, ?, ?, ?)
          `).run(
            petCode,
            resolvedOwnerId,
            String(newPet.name).trim(),
            String(newPet.species).trim(),
            Number(newPet.age) || 1,
            Number(newPet.weight) || 3.5,
            healthStatus || 'STABLE'
          );
          resolvedPetId = Number(pInfo.lastInsertRowid);
        }

        if (!resolvedPetId) {
          return sendJson(res, 400, { success: false, message: 'Cần chọn thú cưng hoặc nhập thông tin bé mới!' });
        }

        const pet = db.prepare('SELECT * FROM pets WHERE id = ? AND is_deleted = 0').get(resolvedPetId);
        if (!pet) return sendJson(res, 404, { success: false, message: 'Thú cưng không tồn tại!' });

        let appCode = recordCode && String(recordCode).trim() ? String(recordCode).trim().toUpperCase() : ('MR-' + Math.floor(1000 + Math.random() * 9000));
        const dupApp = db.prepare('SELECT id FROM appointments WHERE appointment_code = ?').get(appCode);
        const dupRec = db.prepare('SELECT id FROM medical_records WHERE record_code = ?').get(appCode);
        if (dupApp || dupRec) {
          if (recordCode && String(recordCode).trim()) {
            return sendJson(res, 400, { success: false, message: `Mã hồ sơ "${appCode}" đã tồn tại! Vui lòng chọn mã khác hoặc để trống.` });
          }
          appCode = 'MR-' + Date.now().toString().slice(-5);
        }

        const appInfo = db.prepare(`
          INSERT INTO appointments (appointment_code, client_id, pet_id, service_id, doctor_id, appointment_date, initial_symptoms, status, priority, is_emergency)
          VALUES (?, ?, ?, 1, ?, COALESCE(?, datetime('now', 'localtime')), ?, 'COMPLETED', 2, 0)
        `).run(appCode, pet.owner_id, pet.id, doctorId, examinationDate || null, symptoms);
        resolvedAppId = Number(appInfo.lastInsertRowid);
        app = db.prepare('SELECT * FROM appointments WHERE id = ?').get(resolvedAppId);
      }

      const info = db.prepare(`
        INSERT INTO medical_records (record_code, appointment_id, client_id, pet_id, doctor_id, examination_date, symptoms, diagnosis, treatment_plan, prescription_text, doctor_advice, follow_up_date, health_status)
        VALUES (?, ?, ?, ?, ?, COALESCE(?, date('now', 'localtime')), ?, ?, ?, ?, ?, ?, ?)
      `).run(app.appointment_code, resolvedAppId, app.client_id, app.pet_id, doctorId, examinationDate || null, symptoms, diagnosis, treatmentPlan || null, prescriptionText, doctorAdvice || null, followUpDate || null, healthStatus || null);

      if (healthStatus) {
        db.prepare('UPDATE pets SET health_status = ? WHERE id = ?').run(healthStatus, app.pet_id);
      }
      db.prepare("UPDATE appointments SET status = 'COMPLETED' WHERE id = ?").run(resolvedAppId);
      return sendJson(res, 201, { success: true, message: 'Lưu bệnh án thành công!', recordId: Number(info.lastInsertRowid) });
    }

    if (method === 'PUT' && pathname.startsWith('/api/medical-records/')) {
      const id = pathname.split('/')[3];
      const { doctorId, examinationDate, symptoms, diagnosis, treatmentPlan, prescriptionText, doctorAdvice, followUpDate, healthStatus } = await parseBody(req);
      const existing = db.prepare('SELECT id, pet_id FROM medical_records WHERE id = ?').get(id);
      if (!existing) return sendJson(res, 404, { success: false, message: 'Không tìm thấy bệnh án!' });

      db.prepare(`
        UPDATE medical_records
        SET doctor_id = COALESCE(?, doctor_id),
            examination_date = COALESCE(?, examination_date),
            symptoms = COALESCE(?, symptoms),
            diagnosis = COALESCE(?, diagnosis),
            treatment_plan = COALESCE(?, treatment_plan),
            prescription_text = COALESCE(?, prescription_text),
            doctor_advice = COALESCE(?, doctor_advice),
            follow_up_date = COALESCE(?, follow_up_date),
            health_status = COALESCE(?, health_status)
        WHERE id = ?
      `).run(doctorId || null, examinationDate || null, symptoms || null, diagnosis || null, treatmentPlan ?? null, prescriptionText || null, doctorAdvice ?? null, followUpDate ?? null, healthStatus ?? null, id);

      if (healthStatus) {
        db.prepare('UPDATE pets SET health_status = ? WHERE id = ?').run(healthStatus, existing.pet_id);
      }

      return sendJson(res, 200, { success: true, message: 'Đã cập nhật hồ sơ bệnh án!' });
    }

    if (method === 'DELETE' && pathname.startsWith('/api/medical-records/')) {
      const id = pathname.split('/')[3];
      const info = db.prepare('DELETE FROM medical_records WHERE id = ?').run(id);
      if (info.changes === 0) return sendJson(res, 404, { success: false, message: 'Không tìm thấy bệnh án để xóa!' });
      return sendJson(res, 200, { success: true, message: 'Đã xóa hồ sơ bệnh án!' });
    }

    // Lấy thông tin trọn gói để IN BỆNH ÁN (Pet Passport Print)
    if (method === 'GET' && pathname.startsWith('/api/medical-records/') && pathname.endsWith('/print')) {
      const id = pathname.split('/')[3];
      const rec = db.prepare(`
        SELECT mr.*, p.name as pet_name, p.species as pet_spec, p.age as pet_age, p.weight as pet_weight,
               c.full_name as client_name, c.phone as client_phone,
               d.full_name as doctor_name
        FROM medical_records mr
        JOIN pets p ON mr.pet_id = p.id
        JOIN users c ON mr.client_id = c.id
        JOIN users d ON mr.doctor_id = d.id
        WHERE mr.id = ?
      `).get(id);

      if (!rec) return sendJson(res, 404, { success: false, message: 'Không tìm thấy bệnh án!' });
      return sendJson(res, 200, { success: true, data: rec });
    }

    // -------------------------------------------------------------------------
    // API 7: REVIEWS
    // -------------------------------------------------------------------------
    if (method === 'GET' && pathname === '/api/reviews') {
      const reviews = db.prepare('SELECT * FROM reviews WHERE is_approved = 1 ORDER BY id DESC').all();
      return sendJson(res, 200, { success: true, data: reviews });
    }

    if (method === 'POST' && pathname === '/api/reviews') {
      const { appointmentId, clientId, reviewerName, rating, comment } = await parseBody(req);
      if (!clientId || !comment) {
        return sendJson(res, 400, { success: false, message: 'Thiếu thông tin đánh giá!' });
      }
      const reviewDate = new Date().toLocaleDateString('vi-VN');
      const info = db.prepare(`
        INSERT INTO reviews (appointment_id, client_id, reviewer_name, rating, comment, review_date, is_approved)
        VALUES (?, ?, ?, ?, ?, ?, 1)
      `).run(appointmentId || null, clientId, reviewerName || 'Khách hàng', rating || 5, comment, reviewDate);

      if (appointmentId) {
        db.prepare('UPDATE appointments SET is_rated = 1 WHERE id = ?').run(appointmentId);
      }

      return sendJson(res, 201, {
        success: true,
        message: 'Đã lưu đánh giá!',
        data: { id: String(info.lastInsertRowid) }
      });
    }

    // -------------------------------------------------------------------------
    // API 8: ADMIN STAFF & ROLE MANAGEMENT (Cấp tài khoản & Phân quyền)
    // -------------------------------------------------------------------------
    if (method === 'GET' && pathname === '/api/admin/staff') {
      const staffList = db.prepare(`
        SELECT u.id, u.user_code, u.username, u.full_name, u.phone, u.email, u.role, u.is_active,
               dp.specialization as spec, dp.icon, dp.title
        FROM users u
        LEFT JOIN doctor_profiles dp ON u.id = dp.user_id
        WHERE u.role IN ('ADMIN', 'DOCTOR', 'RECEPTIONIST') AND u.is_deleted = 0
        ORDER BY u.id ASC
      `).all();
      return sendJson(res, 200, { success: true, data: staffList });
    }

    if (method === 'POST' && pathname === '/api/admin/staff') {
      const { username, password, fullName, phone, email, role, spec, icon } = await parseBody(req);
      if (!username || !fullName || !phone || !role) {
        return sendJson(res, 400, { success: false, message: 'Vui lòng điền đủ username, họ tên, SĐT và vai trò!' });
      }

      const exist = db.prepare('SELECT id FROM users WHERE (username = ? OR phone = ?) AND is_deleted = 0').get(username, phone);
      if (exist) {
        return sendJson(res, 400, { success: false, message: 'Username hoặc Số điện thoại đã được đăng ký!' });
      }

      const userCode = 'U' + Date.now().toString().slice(-4);
      const pass = password || '123';
      const userEmail = email || `${username}@doraemonpet.vn`;

      const info = db.prepare(`
        INSERT INTO users (user_code, username, password_hash, full_name, phone, email, role, is_active)
        VALUES (?, ?, ?, ?, ?, ?, ?, 1)
      `).run(userCode, username, pass, fullName, phone, userEmail, role);

      const newUserId = Number(info.lastInsertRowid);

      if (role === 'DOCTOR') {
        db.prepare(`
          INSERT INTO doctor_profiles (user_id, specialization, title, icon, is_on_duty)
          VALUES (?, ?, ?, ?, 1)
        `).run(newUserId, spec || 'Nội khoa & Đa khoa thú y', 'Bác sĩ điều trị', icon || '👨‍⚕️');
      }

      return sendJson(res, 201, {
        success: true,
        message: 'Cấp tài khoản nhân viên thành công!',
        data: { id: newUserId, user_code: userCode, username, full_name: fullName, phone, email: userEmail, role }
      });
    }

    if (method === 'PUT' && pathname.startsWith('/api/admin/staff/')) {
      const id = pathname.split('/')[4];
      const { fullName, phone, email, role, isActive, spec, icon } = await parseBody(req);

      const target = db.prepare('SELECT id, role FROM users WHERE id = ? AND is_deleted = 0').get(id);
      if (!target) return sendJson(res, 404, { success: false, message: 'Không tìm thấy tài khoản nhân viên!' });

      db.prepare(`
        UPDATE users 
        SET full_name = COALESCE(?, full_name),
            phone = COALESCE(?, phone),
            email = COALESCE(?, email),
            role = COALESCE(?, role),
            is_active = COALESCE(?, is_active),
            updated_at = datetime('now', 'localtime')
        WHERE id = ?
      `).run(fullName ?? null, phone ?? null, email ?? null, role ?? null, isActive !== undefined ? (isActive ? 1 : 0) : null, id);

      if (role === 'DOCTOR') {
        const dp = db.prepare('SELECT id FROM doctor_profiles WHERE user_id = ?').get(id);
        if (dp) {
          db.prepare('UPDATE doctor_profiles SET specialization = COALESCE(?, specialization), icon = COALESCE(?, icon) WHERE user_id = ?').run(spec ?? null, icon ?? null, id);
        } else {
          db.prepare('INSERT INTO doctor_profiles (user_id, specialization, title, icon) VALUES (?, ?, ?, ?)').run(id, spec || 'Đa khoa thú y', 'Bác sĩ điều trị', icon || '👨‍⚕️');
        }
      }

      return sendJson(res, 200, { success: true, message: 'Cập nhật phân quyền & thông tin nhân sự thành công!' });
    }

    if (method === 'POST' && pathname.includes('/reset-password')) {
      const parts = pathname.split('/');
      const id = parts[4];
      const { newPassword } = await parseBody(req);
      const pass = newPassword || '123';

      const info = db.prepare('UPDATE users SET password_hash = ?, updated_at = datetime(\'now\', \'localtime\') WHERE id = ?').run(pass, id);
      if (info.changes === 0) return sendJson(res, 404, { success: false, message: 'Không tìm thấy tài khoản!' });

      return sendJson(res, 200, { success: true, message: `Đã đổi mật khẩu thành công: ${pass}` });
    }

    if (method === 'DELETE' && pathname.startsWith('/api/admin/staff/')) {
      const id = pathname.split('/')[4];
      const info = db.prepare('UPDATE users SET is_deleted = 1, updated_at = datetime(\'now\', \'localtime\') WHERE id = ?').run(id);
      if (info.changes === 0) return sendJson(res, 404, { success: false, message: 'Không tìm thấy tài khoản để xóa!' });

      return sendJson(res, 200, { success: true, message: 'Đã xóa tài khoản nhân viên thành công!' });
    }

    // -------------------------------------------------------------------------
    // API 9: DORAEMON SHOP PRODUCTS (Chỉ trưng bày giá & hình ảnh tại cửa hàng)
    // -------------------------------------------------------------------------
    if (method === 'GET' && pathname === '/api/shop-products') {
      const rows = db.prepare('SELECT * FROM shop_products WHERE is_deleted = 0 ORDER BY id DESC').all();
      return sendJson(res, 200, {
        success: true,
        data: rows.map(sp => ({
          id: String(sp.id),
          code: sp.product_code,
          name: sp.name,
          category: sp.category || 'Phụ kiện & Dinh dưỡng',
          price: Number(sp.price) || 0,
          priceDisplay: sp.price_display,
          imageUrl: sp.image_url,
          description: sp.description || '',
          inStock: Boolean(sp.in_stock),
          createdAt: sp.created_at
        }))
      });
    }

    if (method === 'POST' && pathname === '/api/shop-products') {
      const { name, category, price, priceDisplay, imageUrl, description, inStock } = await parseBody(req);
      if (!name || !String(name).trim()) {
        return sendJson(res, 400, { success: false, message: 'Vui lòng nhập tên sản phẩm!' });
      }
      if (!imageUrl || !String(imageUrl).trim()) {
        return sendJson(res, 400, { success: false, message: 'Vui lòng tải lên hình ảnh hoặc nhập URL ảnh sản phẩm!' });
      }
      const numPrice = Number(price) || 0;
      const formattedPrice = (priceDisplay && String(priceDisplay).trim())
        ? String(priceDisplay).trim()
        : `${numPrice.toLocaleString('vi-VN')} VNĐ`;
      const code = 'SP' + Date.now().toString().slice(-5);

      const info = db.prepare(`
        INSERT INTO shop_products (product_code, name, category, price, price_display, image_url, description, in_stock)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        code,
        String(name).trim(),
        (category && String(category).trim()) || 'Phụ kiện & Dinh dưỡng',
        numPrice,
        formattedPrice,
        String(imageUrl).trim(),
        (description && String(description).trim()) || '',
        inStock === false ? 0 : 1
      );

      return sendJson(res, 201, {
        success: true,
        message: 'Đã đăng sản phẩm mới vào Doraemon Shop!',
        data: { id: String(info.lastInsertRowid), code }
      });
    }

    if (method === 'PUT' && pathname.startsWith('/api/shop-products/')) {
      const id = pathname.split('/')[3];
      const existing = db.prepare('SELECT * FROM shop_products WHERE id = ? AND is_deleted = 0').get(id);
      if (!existing) {
        return sendJson(res, 404, { success: false, message: 'Không tìm thấy sản phẩm!' });
      }

      const { name, category, price, priceDisplay, imageUrl, description, inStock } = await parseBody(req);
      const nextPrice = price !== undefined ? (Number(price) || 0) : existing.price;
      const nextDisplay = (priceDisplay && String(priceDisplay).trim())
        ? String(priceDisplay).trim()
        : (price !== undefined ? `${nextPrice.toLocaleString('vi-VN')} VNĐ` : existing.price_display);

      db.prepare(`
        UPDATE shop_products
        SET name = COALESCE(?, name),
            category = COALESCE(?, category),
            price = ?,
            price_display = ?,
            image_url = COALESCE(?, image_url),
            description = COALESCE(?, description),
            in_stock = COALESCE(?, in_stock)
        WHERE id = ?
      `).run(
        name !== undefined ? String(name).trim() : null,
        category !== undefined ? String(category).trim() : null,
        nextPrice,
        nextDisplay,
        imageUrl !== undefined ? String(imageUrl).trim() : null,
        description !== undefined ? String(description).trim() : null,
        inStock !== undefined ? (inStock ? 1 : 0) : null,
        id
      );

      return sendJson(res, 200, { success: true, message: 'Đã cập nhật thông tin sản phẩm Doraemon Shop!' });
    }

    if (method === 'DELETE' && pathname.startsWith('/api/shop-products/')) {
      const id = pathname.split('/')[3];
      const info = db.prepare('UPDATE shop_products SET is_deleted = 1 WHERE id = ?').run(id);
      if (info.changes === 0) {
        return sendJson(res, 404, { success: false, message: 'Không tìm thấy sản phẩm để xóa!' });
      }
      return sendJson(res, 200, { success: true, message: 'Đã xóa sản phẩm khỏi Doraemon Shop!' });
    }

    // 404 Not Found
    return sendJson(res, 404, { success: false, message: 'Endpoint không tồn tại' });

  } catch (error) {
    console.error('Lỗi Server:', error);
    return sendJson(res, 500, { success: false, message: error.message });
  }
});

server.listen(PORT, () => {
  console.log(`================================================================`);
  console.log(`🐾 DORAEMONPET BACKEND (NODE.JS + SQLITE) ĐANG CHẠY THÀNH CÔNG!`);
  console.log(`🚀 CSDL Tự Động: ${DB_FILE}`);
  console.log(`🌐 Truy cập Web UI trực tiếp: http://localhost:${PORT}`);
  console.log(`📡 API Base URL: http://localhost:${PORT}/api`);
  console.log(`👉 Không cần cài XAMPP, không cần cấu hình MySQL!`);
  console.log(`================================================================`);
});
