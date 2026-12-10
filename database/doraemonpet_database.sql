-- =============================================================================
-- DÒNG SẢN PHẨM: HỆ THỐNG QUẢN LÝ PHÒNG KHÁM THÚ Y DORAEMONPET
-- MÔN HỌC: QUẢN LÝ DỰ ÁN CNTT - HỌC VIỆN NGÂN HÀNG (KHOA CNTT & KTS)
-- TẬP TIN DỮ LIỆU: CƠ SỞ DỮ LIỆU QUAN HỆ (RDBMS - MySQL 8.0+ / MariaDB)
-- MÔ TẢ: Lược đồ CSDL chuẩn hóa (3NF), Audit fields, Ràng buộc toàn vẹn & Seed Data
-- =============================================================================

DROP DATABASE IF EXISTS doraemonpet_db;
CREATE DATABASE doraemonpet_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE doraemonpet_db;

-- -----------------------------------------------------------------------------
-- 1. BẢNG NGƯỜI DÙNG & TÀI KHOẢN (users)
-- Quản lý tất cả tài khoản: Khách hàng (CLIENT) và Nhân sự phòng khám (STAFF)
-- -----------------------------------------------------------------------------
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_code VARCHAR(20) NOT NULL UNIQUE COMMENT 'Mã người dùng: C1, U2, U3...',
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL COMMENT 'Mật khẩu mã hóa bcrypt hoặc plain 123 khi test',
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(15) NOT NULL UNIQUE,
    email VARCHAR(100) NULL,
    dob DATE NULL COMMENT 'Ngày sinh',
    role ENUM('CLIENT', 'RECEPTIONIST', 'DOCTOR', 'ADMIN') NOT NULL DEFAULT 'CLIENT',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE COMMENT 'Soft-delete flag',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user_role (role),
    INDEX idx_user_phone (phone)
) ENGINE=InnoDB COMMENT='Bảng người dùng hệ thống';

-- -----------------------------------------------------------------------------
-- 2. BẢNG HỒ SƠ BÁC SĨ (doctor_profiles)
-- Mở rộng thông tin chuyên môn cho tài khoản Bác sĩ (Quan hệ 1-1 với users)
-- -----------------------------------------------------------------------------
CREATE TABLE doctor_profiles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    specialization VARCHAR(150) NOT NULL DEFAULT 'Nội khoa & Đa khoa Thú y',
    title VARCHAR(100) NOT NULL DEFAULT 'Bác Sĩ Điều Trị',
    icon VARCHAR(255) NOT NULL DEFAULT '👨‍⚕️' COMMENT 'Emoji hoặc đường dẫn hình ảnh đại diện',
    experience_years INT NOT NULL DEFAULT 3,
    is_on_duty BOOLEAN NOT NULL DEFAULT TRUE COMMENT 'Bác sĩ đang có ca trực',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_doctor_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='Hồ sơ năng lực và chuyên khoa bác sĩ';

-- -----------------------------------------------------------------------------
-- 3. BẢNG THÚ CƯNG (pets)
-- Lưu trữ hồ sơ các bé cưng (Quan hệ 1-N: Một chủ nuôi sở hữu nhiều thú cưng)
-- -----------------------------------------------------------------------------
CREATE TABLE pets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    pet_code VARCHAR(20) NOT NULL UNIQUE COMMENT 'Mã thú cưng: P1, P2...',
    owner_id INT NOT NULL COMMENT 'ID của chủ sở hữu trong bảng users',
    name VARCHAR(50) NOT NULL,
    species VARCHAR(30) NOT NULL COMMENT 'Chó, Mèo, Thỏ, Hamster...',
    breed VARCHAR(50) NULL COMMENT 'Poodle, Corgi, Mèo Anh lông ngắn...',
    gender ENUM('MALE', 'FEMALE', 'UNKNOWN') NOT NULL DEFAULT 'UNKNOWN',
    age DECIMAL(3, 1) NOT NULL DEFAULT 1.0 COMMENT 'Số tuổi (năm)',
    weight DECIMAL(4, 1) NOT NULL DEFAULT 3.5 COMMENT 'Cân nặng (kg)',
    microchip_id VARCHAR(50) NULL COMMENT 'Mã chip định danh nếu có',
    health_status ENUM('STABLE', 'MONITORING', 'CRITICAL', 'RECOVERED') NOT NULL DEFAULT 'STABLE' COMMENT 'Trạng thái theo dõi sức khỏe bởi Bác sĩ',
    notes TEXT NULL,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_pet_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE RESTRICT,
    INDEX idx_pet_owner (owner_id)
) ENGINE=InnoDB COMMENT='Bảng thông tin thú cưng';

-- -----------------------------------------------------------------------------
-- 4. BẢNG DỊCH VỤ PHÒNG KHÁM (services)
-- Danh mục dịch vụ khám chữa bệnh, spa, nội trú
-- -----------------------------------------------------------------------------
CREATE TABLE services (
    id INT AUTO_INCREMENT PRIMARY KEY,
    service_code VARCHAR(20) NOT NULL UNIQUE COMMENT 'Mã dịch vụ: S1, S2...',
    name VARCHAR(150) NOT NULL,
    price DECIMAL(12, 2) NOT NULL COMMENT 'Đơn giá dạng số chuẩn',
    price_display VARCHAR(50) NOT NULL COMMENT 'Hiển thị thân thiện: 200.000 VNĐ',
    duration_minutes INT NOT NULL DEFAULT 30 COMMENT 'Thời lượng dự kiến phục vụ thuật toán xếp lịch',
    icon VARCHAR(20) NOT NULL DEFAULT '🩺',
    image_url VARCHAR(255) NULL,
    description TEXT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB COMMENT='Danh mục dịch vụ y tế và chăm sóc pet';

-- -----------------------------------------------------------------------------
-- 4B. BẢNG PHÒNG KHÁM & ĐIỀU PHỐI (rooms)
-- Lễ tân quản lý sơ đồ phòng trống, đang khám, cấp cứu hoặc bảo trì
-- -----------------------------------------------------------------------------
CREATE TABLE rooms (
    id INT AUTO_INCREMENT PRIMARY KEY,
    room_code VARCHAR(20) NOT NULL UNIQUE COMMENT 'Mã phòng: R1, R2...',
    name VARCHAR(100) NOT NULL,
    room_type ENUM('EXAM', 'DIAGNOSTIC', 'EMERGENCY', 'SURGERY', 'SPA') NOT NULL DEFAULT 'EXAM',
    floor VARCHAR(30) NOT NULL DEFAULT 'Tầng 1',
    icon VARCHAR(20) NOT NULL DEFAULT '🏥',
    status ENUM('AVAILABLE', 'MAINTENANCE') NOT NULL DEFAULT 'AVAILABLE',
    notes VARCHAR(255) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB COMMENT='Sơ đồ phòng chức năng phòng khám';

-- -----------------------------------------------------------------------------
-- 5. BẢNG LỊCH HẸN & TIẾP NHẬN (appointments)
-- Trung tâm luồng nghiệp vụ: Đặt lịch, Kiểm tra trùng lịch R3 & Ca Cấp cứu
-- -----------------------------------------------------------------------------
CREATE TABLE appointments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    appointment_code VARCHAR(20) NOT NULL UNIQUE COMMENT 'DRM-XXXX hoặc EMG-XXXX (Cấp cứu)',
    client_id INT NOT NULL COMMENT 'Khách hàng đặt lịch',
    pet_id INT NOT NULL COMMENT 'Bé cưng được khám',
    service_id INT NOT NULL COMMENT 'Dịch vụ đăng ký',
    doctor_id INT NULL COMMENT 'Bác sĩ phụ trách thăm khám',
    room_id INT NULL COMMENT 'Phòng khám được Lễ tân sắp xếp',
    appointment_date DATETIME NOT NULL COMMENT 'Ngày giờ hẹn khám',
    status ENUM('PENDING', 'CONFIRMED', 'CHECKED_IN', 'EMERGENCY', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
    priority INT NOT NULL DEFAULT 2 COMMENT '1: Cấp cứu khẩn cấp (Pin top), 2: Khám thông thường',
    is_emergency BOOLEAN NOT NULL DEFAULT FALSE,
    initial_symptoms TEXT NULL COMMENT 'Mô tả triệu chứng hoặc lý do khẩn cấp',
    is_rated BOOLEAN NOT NULL DEFAULT FALSE COMMENT 'Đã gửi đánh giá sao hay chưa',
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_app_client FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT fk_app_pet FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE RESTRICT,
    CONSTRAINT fk_app_service FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE RESTRICT,
    CONSTRAINT fk_app_doctor FOREIGN KEY (doctor_id) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_app_room FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE SET NULL,
    
    -- Chỉ mục tối ưu hóa thuật toán kiểm tra xung đột thời gian thực (Rủi ro đường găng R3)
    INDEX idx_conflict_doctor_time (doctor_id, appointment_date, status),
    INDEX idx_doctor_queue (status, priority, appointment_date)
) ENGINE=InnoDB COMMENT='Quản lý hồ sơ lịch hẹn và hàng đợi cấp cứu';

-- -----------------------------------------------------------------------------
-- 6. BẢNG SỔ SỨC KHỎE & BỆNH ÁN LÂM SÀNG (medical_records)
-- Kết quả chẩn đoán của Bác sĩ sau buổi khám (Pet Passport Data)
-- -----------------------------------------------------------------------------
CREATE TABLE medical_records (
    id INT AUTO_INCREMENT PRIMARY KEY,
    record_code VARCHAR(20) NOT NULL UNIQUE COMMENT 'Mã bệnh án: DRM-XXXX',
    appointment_id INT NOT NULL UNIQUE COMMENT 'Liên kết 1-1 với lịch hẹn đã hoàn thành',
    client_id INT NOT NULL,
    pet_id INT NOT NULL,
    doctor_id INT NOT NULL,
    examination_date DATE NOT NULL,
    symptoms TEXT NOT NULL COMMENT 'Triệu chứng lâm sàng khi tiếp nhận',
    diagnosis TEXT NOT NULL COMMENT 'Chẩn đoán y khoa xác định',
    treatment_plan TEXT NULL COMMENT 'Phương pháp can thiệp / thủ thuật',
    prescription_text TEXT NOT NULL COMMENT 'Đơn thuốc hiển thị tổng quan',
    doctor_advice TEXT NULL COMMENT 'Lời dặn dò chăm sóc tại nhà',
    follow_up_date DATE NULL COMMENT 'Lịch hẹn tái khám',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_mr_app FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE RESTRICT,
    CONSTRAINT fk_mr_client FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT fk_mr_pet FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE RESTRICT,
    CONSTRAINT fk_mr_doctor FOREIGN KEY (doctor_id) REFERENCES users(id) ON DELETE RESTRICT,
    INDEX idx_mr_pet (pet_id),
    INDEX idx_mr_client (client_id)
) ENGINE=InnoDB COMMENT='Sổ sức khỏe điện tử và bệnh án';

-- -----------------------------------------------------------------------------
-- 7. BẢNG CHI TIẾT TOA THUỐC (prescriptions) - Chuẩn hóa 3NF
-- Tách nhỏ đơn thuốc thành từng dòng chi tiết để quản lý kho dược và in ấn
-- -----------------------------------------------------------------------------
CREATE TABLE prescriptions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    record_id INT NOT NULL,
    medicine_name VARCHAR(150) NOT NULL,
    dosage VARCHAR(100) NOT NULL COMMENT 'Hàm lượng: 250mg, 5ml...',
    quantity INT NOT NULL DEFAULT 1,
    unit VARCHAR(20) NOT NULL DEFAULT 'Viên' COMMENT 'Viên, Lọ, Gói, Tuýp...',
    usage_instructions VARCHAR(255) NOT NULL COMMENT 'Ví dụ: 1 viên/ngày x 5 ngày sau ăn',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_prescription_record FOREIGN KEY (record_id) REFERENCES medical_records(id) ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='Bảng kê chi tiết đơn thuốc';

-- -----------------------------------------------------------------------------
-- 7B. BẢNG NHẬT KÝ THEO DÕI THÚ CƯNG (pet_tracking_logs)
-- Bác sĩ ghi nhận chỉ số cân nặng, thân nhiệt và diễn tiến sức khỏe thú cưng
-- -----------------------------------------------------------------------------
CREATE TABLE pet_tracking_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    pet_id INT NOT NULL,
    doctor_id INT NOT NULL,
    health_status ENUM('STABLE', 'MONITORING', 'CRITICAL', 'RECOVERED') NOT NULL DEFAULT 'MONITORING',
    weight DECIMAL(4, 1) NULL,
    temperature DECIMAL(4, 1) NULL,
    note TEXT NOT NULL,
    logged_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_track_pet FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE CASCADE,
    CONSTRAINT fk_track_doctor FOREIGN KEY (doctor_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_track_pet (pet_id, logged_at)
) ENGINE=InnoDB COMMENT='Nhật ký theo dõi diễn tiến sức khỏe thú cưng';

-- -----------------------------------------------------------------------------
-- 8. BẢNG ĐÁNH GIÁ DỊCH VỤ (reviews)
-- Phản hồi và chấm điểm sao của khách hàng
-- -----------------------------------------------------------------------------
CREATE TABLE reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    appointment_id INT NULL,
    client_id INT NOT NULL,
    reviewer_name VARCHAR(100) NOT NULL,
    rating TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT NOT NULL,
    review_date DATE NOT NULL,
    is_approved BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_review_app FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL,
    CONSTRAINT fk_review_client FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='Đánh giá chất lượng dịch vụ phòng khám';

-- -----------------------------------------------------------------------------
-- 9. BẢNG NHẬT KÝ KIỂM TOÁN HỆ THỐNG & ĐƯỜNG GĂNG (audit_logs)
-- Ghi nhận lịch sử xử lý xung đột trùng lịch R3, tiếp nhận ca cấp cứu
-- -----------------------------------------------------------------------------
CREATE TABLE audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    action_type VARCHAR(50) NOT NULL COMMENT 'CHECK_R3_CONFLICT, DISPATCH_EMERGENCY, UPDATE_STATUS...',
    table_name VARCHAR(50) NULL,
    record_id INT NULL,
    description TEXT NOT NULL,
    ip_address VARCHAR(45) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_log_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB COMMENT='Lịch sử hoạt động và kiểm soát rủi ro hệ thống';


-- =============================================================================
-- DỮ LIỆU KHỞI TẠO (SEED DATA) CHUẨN TỪ HARDCODE HIỆN TẠI
-- =============================================================================

-- 1. Insert Danh mục Dịch vụ (services)
INSERT INTO services (id, service_code, name, price, price_display, duration_minutes, icon, image_url, description) VALUES
(1, 'S1', 'Khám Tổng Quát & Tầm Soát', 200000.00, '200.000 VNĐ', 30, '🩺', 'https://images.unsplash.com/photo-1576201836106-db1758fd1c97?auto=format&fit=crop&w=800&q=80', 'Đánh giá thể trạng toàn diện, tim phổi, tai mắt và hệ tiêu hóa.'),
(2, 'S2', 'Tiêm Phòng Vaccine & Tẩy Giun', 350000.00, '350.000 VNĐ', 20, '💉', 'https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?auto=format&fit=crop&w=800&q=80', 'Vaccine 5 bệnh, 7 bệnh cho chó mèo chính hãng có tem chứng nhận.'),
(3, 'S3', 'Siêu Âm Màu 4D & X-Quang', 450000.00, '450.000 VNĐ', 40, '🔬', 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=800&q=80', 'Siêu âm màu 4D, X-Quang kỹ thuật số thế hệ mới chẩn đoán chính xác.'),
(4, 'S4', 'Phẫu Thuật Triệt Sản An Toàn', 800000.00, '800.000 VNĐ+', 60, '✂️', 'https://images.unsplash.com/photo-1513360371669-4adf3dd7dff8?auto=format&fit=crop&w=800&q=80', 'Mổ thẩm mỹ đường rạch nhỏ mau lành, gây mê bay hơi an toàn.'),
(5, 'S5', 'Spa Cắt Tỉa Lông Thẩm Mỹ', 300000.00, '300.000 VNĐ', 60, '🛁', 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?auto=format&fit=crop&w=800&q=80', 'Tắm thủy trị liệu, vắt tuyến hôi, vệ sinh tai và cắt tỉa tạo kiểu.'),
(6, 'S6', 'Khách Sạn & Chăm Sóc Nội Trú', 250000.00, '250.000 VNĐ/ngày', 1440, '🏨', 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=800&q=80', 'Phòng điều hòa 24/24 biệt lập, giám sát y tế liên tục.');

-- 2. Insert Người dùng (users): Khách hàng & Nhân sự
INSERT INTO users (id, user_code, username, password_hash, full_name, phone, email, dob, role) VALUES
(1, 'C1', 'khachhang', '123', 'Nguyễn Văn Hùng', '0912345678', 'hung.nguyen@gmail.com', '1990-01-01', 'CLIENT'),
(2, 'C2', 'thuha', '123', 'Phạm Thu Hà', '0988776655', 'thuha.pham@gmail.com', '2003-05-15', 'CLIENT'),
(3, 'U2', 'letan', '123', 'Lễ Tân Yến', '0900000001', 'letan@doraemonpet.vn', '1998-08-20', 'RECEPTIONIST'),
(4, 'U3', 'bsvanan', '123', 'BS. Văn An', '0900000002', 'bsvanan@doraemonpet.vn', '1985-03-12', 'DOCTOR'),
(5, 'U5', 'bsmyduyen', '123', 'BS. Mỹ Duyên', '0900000003', 'bsmyduyen@doraemonpet.vn', '1992-11-25', 'DOCTOR'),
(6, 'U6', 'bshoangnam', '123', 'BS. Hoàng Nam', '0900000004', 'bshoangnam@doraemonpet.vn', '1988-06-18', 'DOCTOR'),
(7, 'U4', 'admin', '123', 'Admin Trưởng', '0999999999', 'admin@doraemonpet.vn', '1980-01-01', 'ADMIN'),
(8, 'U7', 'letan2', '123', 'Lễ Tân Minh Anh', '0900000005', 'letan2@doraemonpet.vn', '1999-04-10', 'RECEPTIONIST'),
(9, 'U8', 'bacsi', '123', 'BS. Ngọc Linh', '0900000006', 'bacsi@doraemonpet.vn', '1990-09-15', 'DOCTOR');

-- 3. Insert Hồ sơ Bác sĩ (doctor_profiles)
INSERT INTO doctor_profiles (user_id, specialization, title, icon, experience_years, is_on_duty) VALUES
(4, 'Nội khoa & Cấp cứu Thú nhỏ', 'Bác Sĩ CKI', '👨‍⚕️', 12, TRUE),
(5, 'Dinh dưỡng & Da liễu Thú y', 'Thạc Sĩ Thú Y', '👩‍⚕️', 8, TRUE),
(6, 'Chẩn đoán hình ảnh & Ngoại khoa', 'Bác Sĩ Trưởng Khoa Ngoại', '👨‍⚕️', 10, TRUE),
(9, 'Tiêm phòng & Chăm sóc Nội trú', 'Bác Sĩ Điều Trị', '👩‍⚕️', 6, TRUE);

-- 4. Insert Thú cưng (pets)
INSERT INTO pets (id, pet_code, owner_id, name, species, breed, gender, age, weight, health_status, notes) VALUES
(1, 'P1', 1, 'Miu Miu', 'Mèo', 'Mèo Ta Tam Thể', 'FEMALE', 2.0, 3.5, 'MONITORING', 'Bé ngoan, hơi nhát người lạ'),
(2, 'P2', 1, 'Bông', 'Chó', 'Poodle Trắng', 'MALE', 1.0, 5.0, 'STABLE', 'Đã tiêm 2 mũi vaccine cơ bản'),
(3, 'P3', 2, 'Bơ Lạc', 'Mèo', 'Mèo Anh Lông Ngắn', 'MALE', 1.5, 4.2, 'CRITICAL', 'Thích ăn gel dinh dưỡng');

-- 4B. Insert Phòng khám (rooms)
INSERT INTO rooms (id, room_code, name, room_type, floor, icon, status, notes) VALUES
(1, 'R1', 'Phòng Khám 1 - Nội Khoa', 'EXAM', 'Tầng 1', '🩺', 'AVAILABLE', 'Trang bị ống nghe, máy đo huyết áp thú y'),
(2, 'R2', 'Phòng Khám 2 - Tiêm & Da Liễu', 'EXAM', 'Tầng 1', '💉', 'AVAILABLE', 'Tủ lạnh bảo quản Vaccine chuẩn GSP'),
(3, 'R3', 'Phòng Siêu Âm 4D & X-Quang', 'DIAGNOSTIC', 'Tầng 1', '🔬', 'AVAILABLE', 'Máy siêu âm màu 4D, X-Quang kỹ thuật số'),
(4, 'R4', 'Phòng Cấp Cứu (ICU)', 'EMERGENCY', 'Tầng 1', '🚨', 'AVAILABLE', 'Bình oxy, máy thở, monitor theo dõi nhịp tim'),
(5, 'R5', 'Phòng Phẫu Thuật Vô Trùng', 'SURGERY', 'Tầng 2', '✂️', 'AVAILABLE', 'Máy gây mê bay hơi, đèn mổ không bóng'),
(6, 'R6', 'Phòng Spa & Nội Trú', 'SPA', 'Tầng 2', '🛁', 'AVAILABLE', 'Bồn sục thủy lực & chuồng lưu trú điều hòa');

-- 5. Insert Lịch hẹn (appointments)
INSERT INTO appointments (id, appointment_code, client_id, pet_id, service_id, doctor_id, room_id, appointment_date, status, priority, is_emergency, initial_symptoms, is_rated) VALUES
(1, 'DRM-8888', 1, 1, 1, 4, 1, '2026-11-06 14:00:00', 'CHECKED_IN', 2, FALSE, 'Bé hơi mệt và bỏ ăn sáng nay', FALSE),
(2, 'DRM-9999', 1, 2, 2, 5, 2, '2026-11-07 10:00:00', 'PENDING', 2, FALSE, 'Tiêm nhắc lại mũi 7 bệnh định kỳ', FALSE),
(3, 'DRM-7777', 1, 1, 3, 6, 3, '2026-10-15 10:00:00', 'COMPLETED', 2, FALSE, 'Kiểm tra siêu âm tổng quát đường ruột', TRUE),
(4, 'EMG-1024', 2, 3, 1, 4, 4, '2026-11-06 15:00:00', 'EMERGENCY', 1, TRUE, '🚨 CẤP CỨU: Bé nôn mửa liên tục và có dấu hiệu co giật, khó thở', FALSE);

-- 6. Insert Sổ sức khỏe & Bệnh án mẫu (medical_records)
INSERT INTO medical_records (id, record_code, appointment_id, client_id, pet_id, doctor_id, examination_date, symptoms, diagnosis, treatment_plan, prescription_text, doctor_advice, follow_up_date) VALUES
(1, 'DRM-7777', 3, 1, 1, 4, '2026-10-15', 
 'Hắt hơi nhiều, chảy nước mũi trong, thân nhiệt 39.2°C, bỏ ăn 1 bữa.',
 'Viêm hô hấp trên thể nhẹ do thay đổi thời tiết',
 'Làm ấm cơ thể, vệ sinh mũi họng, bổ sung dung dịch điện giải và vitamin C.',
 '1. Siro kháng viêm PetHeal (5ml x 2 lần/ngày, sau ăn)
2. Men vi sinh hỗ trợ tiêu hóa ProbioVet (1 gói/ngày)
3. Gel dinh dưỡng Nutri-Plus (3cm x 2 lần/ngày)',
 'Kiêng tắm nước lạnh trong 1 tuần, giữ ấm chuồng nuôi và tái khám nếu sốt cao trở lại.',
 '2026-10-22');

-- 7. Insert Chi tiết đơn thuốc (prescriptions) - Chuẩn 3NF
INSERT INTO prescriptions (record_id, medicine_name, dosage, quantity, unit, usage_instructions) VALUES
(1, 'Siro kháng viêm PetHeal', '5ml', 1, 'Chai', 'Uống 5ml x 2 lần/ngày, sau bữa ăn'),
(1, 'Men vi sinh ProbioVet', '1 gói (5g)', 10, 'Gói', 'Pha với 20ml nước ấm hoặc trộn vào thức ăn 1 gói/ngày'),
(1, 'Gel dinh dưỡng Nutri-Plus', '120g', 1, 'Tuýp', 'Cho ăn trực tiếp 3cm x 2 lần/ngày để phục hồi sức khỏe');

-- 7B. Insert Nhật ký theo dõi thú cưng mẫu (pet_tracking_logs)
INSERT INTO pet_tracking_logs (pet_id, doctor_id, health_status, weight, temperature, note) VALUES
(1, 4, 'MONITORING', 3.5, 38.9, 'Thân nhiệt đã giảm từ 39.2°C xuống 38.9°C, bé bắt đầu ăn lại được thức ăn ướt.'),
(3, 4, 'CRITICAL', 4.2, 39.5, 'Đang truyền dịch và theo dõi hô hấp tại Phòng Cấp Cứu (ICU).');

-- 8. Insert Đánh giá từ khách hàng (reviews)
INSERT INTO reviews (id, appointment_id, client_id, reviewer_name, rating, comment, review_date) VALUES
(1, 3, 2, 'Trần Thu Hà', 5, 'Phòng khám sạch sẽ, bác sĩ mát tay. Bé Cún nhà mình đi tiêm mà không khóc tẹo nào!', '2026-10-20'),
(2, NULL, 1, 'Lý Thị Lệ', 5, 'Tuyệt vời! Dịch vụ cắt tỉa lông ở đây làm bé nhà mình trông xinh xắn hẳn ra.', '2026-10-25'),
(3, NULL, 1, 'Bùi Trọng Nam', 5, 'Bác sĩ giải thích bệnh tình rất cặn kẽ và tận tâm. Cảm ơn DoraemonPet!', '2026-11-02');

-- 9. Insert Nhật ký hệ thống mẫu (audit_logs)
INSERT INTO audit_logs (user_id, action_type, table_name, record_id, description) VALUES
(3, 'DISPATCH_EMERGENCY', 'appointments', 4, 'Tiếp nhận ca cấp cứu khẩn cấp EMG-1024 cho bé Bơ Lạc. Đẩy lên đầu hàng đợi Bác sĩ.'),
(4, 'COMPLETE_EXAM', 'medical_records', 1, 'Bác sĩ Văn An hoàn thành khám và kê đơn cho bé Miu Miu (Mã lịch DRM-7777).');
