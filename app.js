/* ==========================================================================
   DORAEMONPET VETERINARY CLINIC - APPLICATION LOGIC & STORE (JS)
   ========================================================================== */

// --- INITIAL MOCK STORE DATA ---
const INITIAL_DATA = {
  services: [
    { id: "SRV-01", name: "Khám Tổng Quát & Tầm Soát Sức Khỏe", price: "200.000 VNĐ", icon: "🩺", desc: "Đánh giá thể trạng toàn diện, tim phổi, răng miệng, tai mắt và hệ tiêu hóa." },
    { id: "SRV-02", name: "Tiêm Phòng Vaccine & Tẩy Giun", price: "350.000 VNĐ", icon: "💉", desc: "Vaccine 5 bệnh, 7 bệnh cho chó mèo chính hãng có tem chứng nhận." },
    { id: "SRV-03", name: "Chẩn Đoán Hình Ảnh (Siêu Âm / X-Quang)", price: "450.000 VNĐ", icon: "🔬", desc: "Siêu âm màu 4D, X-Quang kỹ thuật số thế hệ mới chẩn đoán chính xác." },
    { id: "SRV-04", name: "Phẫu Thuật & Cấp Cứu 24/7", price: "1.500.000 VNĐ", icon: "🚑", desc: "Mổ đẻ, triệt sản, mổ xương, phẫu thuật mô mềm với hệ thống gây mê đạt chuẩn." },
    { id: "SRV-05", name: "Spa & Grooming Cắt Tỉa Lông Chuyên Nghiệp", price: "300.000 VNĐ", icon: "✂️", desc: "Tắm thủy trị liệu, vắt tuyến mồ hôi, cắt tỉa tạo kiểu thẩm mỹ." },
    { id: "SRV-06", name: "Điều Trị Nội Trú & Khách Sạn Thú Cưng", price: "250.000 VNĐ/ngày", icon: "🐾", desc: "Phòng chăm sóc biệt lập, điều hòa 24/24, giám sát y tế liên tục." }
  ],

  doctors: [
    { id: "DOC-01", name: "BS. CKI. Nguyễn Văn An", title: "Trưởng Khoa Nội & Cấp Cứu", spec: "12+ năm kinh nghiệm điều trị bệnh nhiễm trùng & nội khoa phức tạp.", avatar: "👨‍⚕️" },
    { id: "DOC-02", name: "BS. Trần Thị Mai", title: "Chuyên Khoa Ngoại Phẫu Thuật", spec: "Chuyên gia phẫu thuật xương khớp & chỉnh hình thú nhỏ.", avatar: "👩‍⚕️" },
    { id: "DOC-03", name: "BS. Lê Hoàng Nam", title: "Chẩn Đoán Hình Ảnh & Xét Nghiệm", spec: "Thạc sĩ Thú y đại học Nông Lâm, chuyên gia siêu âm 4D.", avatar: "👨‍⚕️" },
    { id: "DOC-04", name: "BS. Phạm Mỹ Duyên", title: "Chuyên Gia Spa & Dinh Dưỡng", spec: "Tư vấn dinh dưỡng chuyên sâu & chăm sóc da liễu cho thú cưng.", avatar: "👩‍⚕️" }
  ],

  appointments: [
    {
      id: "AP-1001",
      code: "DRM-8921",
      customerName: "Nguyễn Văn Hùng",
      phone: "0912345678",
      email: "hung.nguyen@gmail.com",
      petName: "Miu Miu",
      petSpecies: "Mèo",
      petAge: 2,
      serviceId: "SRV-01",
      doctorId: "DOC-01",
      dateTime: "2026-10-02T09:30",
      status: "CHECKED_IN",
      note: "Mèo có dấu hiệu chán ăn 2 ngày nay."
    },
    {
      id: "AP-1002",
      code: "DRM-4512",
      customerName: "Lê Minh Thu",
      phone: "0987654321",
      email: "thule@gmail.com",
      petName: "Lucky",
      petSpecies: "Chó",
      petAge: 3,
      serviceId: "SRV-02",
      doctorId: "DOC-02",
      dateTime: "2026-10-02T14:00",
      status: "PENDING",
      note: "Tiêm nhắc lại vaccine 7 bệnh."
    },
    {
      id: "AP-1003",
      code: "DRM-7734",
      customerName: "Phạm Quốc Bảo",
      phone: "0905123456",
      email: "baopham@gmail.com",
      petName: "Béo",
      petSpecies: "Mèo",
      petAge: 4,
      serviceId: "SRV-03",
      doctorId: "DOC-03",
      dateTime: "2026-10-01T10:00",
      status: "COMPLETED",
      note: "Khám định kỳ & siêu âm bụng."
    }
  ],

  medicalRecords: [
    {
      recordId: "MR-5001",
      appointmentCode: "DRM-7734",
      customerName: "Phạm Quốc Bảo",
      phone: "0905123456",
      petName: "Béo",
      petSpecies: "Mèo",
      doctorName: "BS. Lê Hoàng Nam",
      recordDate: "2026-10-01 10:45",
      symptoms: "Bụng hơi chướng, ăn ít.",
      diagnosis: "Viêm dạ dày cấp tính nhẹ do dị ứng thức ăn.",
      treatment: "Truyền dịch bù khoáng, tiêm kháng viêm.",
      prescription: "- Salmomed 100mg (Ngày 2 viên x 5 ngày)\n- Gel dinh dưỡng Nutriplus (1 tuýp)\n- Đổi sang hạt nhạy cảm dạ dày.",
      followUpDate: "2026-10-08",
      doctorNotes: "Tái khám sau 7 ngày nếu còn nôn trớ. Kiêng thức ăn nhiều dầu mỡ."
    }
  ],

  users: [
    { id: "USR-01", name: "Nguyễn Văn Hùng", role: "CLIENT", phone: "0912345678", password: "123" }, // simplified for demo
    { id: "USR-02", name: "Trần Thị Lễ Tân", role: "RECEPTIONIST", phone: "0900000001", password: "123" },
    { id: "USR-03", name: "BS. CKI. Nguyễn Văn An", role: "DOCTOR", phone: "0900000002", password: "123" },
    { id: "USR-04", name: "Admin DoraemonPet", role: "ADMIN", phone: "0999999999", password: "123" }
  ]
};

// --- APP STATE & LOCALSTORAGE ---
class AppStore {
  constructor() {
    this.initStore();
  }

  initStore() {
    if (!localStorage.getItem('doraemonpet_db')) {
      localStorage.setItem('doraemonpet_db', JSON.stringify(INITIAL_DATA));
    }
  }

  getDb() {
    return JSON.parse(localStorage.getItem('doraemonpet_db')) || INITIAL_DATA;
  }

  saveDb(db) {
    localStorage.setItem('doraemonpet_db', JSON.stringify(db));
  }

  resetStore() {
    localStorage.setItem('doraemonpet_db', JSON.stringify(INITIAL_DATA));
    localStorage.removeItem('doraemonpet_current_user');
    location.reload();
  }

  getCurrentUser() {
    const userStr = localStorage.getItem('doraemonpet_current_user');
    return userStr ? JSON.parse(userStr) : null;
  }

  setCurrentUser(user) {
    if (user) {
      localStorage.setItem('doraemonpet_current_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('doraemonpet_current_user');
    }
  }
}

const store = new AppStore();

// --- CONTROLLER LOGIC ---
document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  updateUserNav();
  initBookingForm();
  initCustomerLookup();
  initDashboard();
  populateServiceAndDoctorDropdowns();
  renderAllViews();
  applyRbacRules();
});

// --- NAVIGATION & TABS ---
function initNavigation() {
  const navBtns = document.querySelectorAll('[data-view-target]');
  navBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const targetView = btn.getAttribute('data-view-target');
      attemptSwitchView(targetView);
    });
  });
}

function attemptSwitchView(viewId) {
  const currentUser = store.getCurrentUser();
  const protectedViews = ['view-booking', 'view-appointments', 'view-records', 'view-dashboard'];
  
  if (protectedViews.includes(viewId) && !currentUser) {
    showToast('Vui lòng đăng nhập để sử dụng tính năng này.');
    openAuthModal();
    return;
  }

  if (viewId === 'view-dashboard') {
    if (!['RECEPTIONIST', 'DOCTOR', 'ADMIN'].includes(currentUser.role)) {
      showToast('Bạn không có quyền truy cập khu vực này.');
      return;
    }
  }

  switchView(viewId);
}

function switchView(viewId) {
  const allViews = document.querySelectorAll('.view-section');
  const allNavBtns = document.querySelectorAll('[data-view-target]');

  allViews.forEach(v => v.classList.remove('active'));
  allNavBtns.forEach(b => b.classList.remove('active'));

  const activeView = document.getElementById(viewId);
  if (activeView) {
    activeView.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Active state for corresponding nav button
  const matchingNavBtn = document.querySelector(`[data-view-target="${viewId}"]`);
  if (matchingNavBtn) {
    matchingNavBtn.classList.add('active');
  }

  // Refresh dynamic contents on view switch
  if (viewId === 'view-booking') prefillBookingForm();
  if (viewId === 'view-dashboard') renderDashboardContent();
  if (viewId === 'view-appointments') handleCustomerAppointmentLookup();
  if (viewId === 'view-records') handleCustomerMedicalLookup();
}

// --- AUTHENTICATION & RBAC ---
let isRegisterMode = false;

function openAuthModal() {
  document.getElementById('authModal').classList.add('active');
}

function closeAuthModal() {
  document.getElementById('authModal').classList.remove('active');
  document.getElementById('authForm').reset();
  document.getElementById('authErrorMsg').textContent = '';
}

function toggleAuthMode(e) {
  e.preventDefault();
  isRegisterMode = !isRegisterMode;
  const nameGroup = document.getElementById('authNameGroup');
  const title = document.getElementById('authModalTitle');
  const btn = document.getElementById('authSubmitBtn');
  const switchText = document.getElementById('authSwitchText');
  const switchLink = e.target;
  
  if (isRegisterMode) {
    nameGroup.style.display = 'block';
    document.getElementById('authName').required = true;
    title.textContent = 'Đăng Ký Tài Khoản';
    btn.textContent = 'Đăng Ký';
    switchText.textContent = 'Đã có tài khoản?';
    switchLink.textContent = 'Đăng nhập';
  } else {
    nameGroup.style.display = 'none';
    document.getElementById('authName').required = false;
    title.textContent = 'Đăng Nhập Tài Khoản';
    btn.textContent = 'Đăng Nhập';
    switchText.textContent = 'Chưa có tài khoản?';
    switchLink.textContent = 'Đăng ký ngay';
  }
}

function handleAuthSubmit(e) {
  e.preventDefault();
  const phone = document.getElementById('authPhone').value.trim();
  const password = document.getElementById('authPassword').value.trim();
  const name = document.getElementById('authName').value.trim();
  const errorMsg = document.getElementById('authErrorMsg');
  const db = store.getDb();

  errorMsg.textContent = '';

  if (isRegisterMode) {
    const existingUser = db.users.find(u => u.phone === phone);
    if (existingUser) {
      errorMsg.textContent = 'Số điện thoại này đã được đăng ký.';
      return;
    }
    const newUser = {
      id: `USR-${Date.now()}`,
      name: name,
      phone: phone,
      password: password,
      role: 'CLIENT'
    };
    db.users.push(newUser);
    store.saveDb(db);
    store.setCurrentUser(newUser);
    showToast('Đăng ký tài khoản thành công!');
  } else {
    const user = db.users.find(u => u.phone === phone && u.password === password);
    if (!user) {
      errorMsg.textContent = 'Số điện thoại hoặc mật khẩu không chính xác.';
      return;
    }
    store.setCurrentUser(user);
    showToast('Đăng nhập thành công!');
  }

  closeAuthModal();
  updateUserNav();
  applyRbacRules();
  switchView('view-home'); // Reset view to home upon login/register
}

function handleLogout() {
  store.setCurrentUser(null);
  showToast('Đã đăng xuất.');
  updateUserNav();
  applyRbacRules();
  switchView('view-home');
}

function updateUserNav() {
  const userActions = document.getElementById('userNavActions');
  const currentUser = store.getCurrentUser();
  if (!userActions) return;

  if (currentUser) {
    let roleBadge = '';
    if (currentUser.role !== 'CLIENT') {
      roleBadge = `<span style="font-size: 0.7rem; background: var(--secondary-light); color: var(--primary); padding: 2px 6px; border-radius: 4px; margin-left: 6px; font-weight: 800;">${getRoleNameShort(currentUser.role)}</span>`;
    }
    
    userActions.innerHTML = `
      <div style="display: flex; align-items: center; gap: 12px;">
        <div style="font-weight: 700; color: var(--primary-dark);">👤 ${currentUser.name} ${roleBadge}</div>
        <button onclick="switchView('view-booking')" class="btn btn-sm btn-accent">📅 Đặt Lịch Ngay</button>
        <button onclick="handleLogout()" class="btn btn-sm btn-outline">Đăng Xuất</button>
      </div>
    `;
  } else {
    userActions.innerHTML = `
      <button onclick="openAuthModal()" class="btn btn-outline" style="margin-right: 10px;">Đăng Nhập</button>
      <button onclick="switchView('view-booking')" class="btn btn-accent">📅 Đặt Lịch Ngay</button>
    `;
  }
}

function applyRbacRules() {
  const currentUser = store.getCurrentUser();
  const adminNav = document.getElementById('adminNavBtn');

  if (currentUser && ['RECEPTIONIST', 'DOCTOR', 'ADMIN'].includes(currentUser.role)) {
    if (adminNav) adminNav.style.display = 'flex';
  } else {
    if (adminNav) adminNav.style.display = 'none';
  }
}

function getRoleName(role) {
  switch (role) {
    case 'CLIENT': return 'Khách hàng (Chủ nuôi)';
    case 'RECEPTIONIST': return 'Nhân viên Lễ tân';
    case 'DOCTOR': return 'Bác sĩ Thú y';
    case 'ADMIN': return 'Quản trị viên (Admin)';
    default: return role;
  }
}

function getRoleNameShort(role) {
  switch (role) {
    case 'RECEPTIONIST': return 'LỄ TÂN';
    case 'DOCTOR': return 'BÁC SĨ';
    case 'ADMIN': return 'ADMIN';
    default: return '';
  }
}

// --- POPULATE DROPDOWNS ---
function populateServiceAndDoctorDropdowns() {
  const db = store.getDb();
  const serviceSelect = document.getElementById('bookingService');
  const doctorSelect = document.getElementById('bookingDoctor');

  if (serviceSelect) {
    serviceSelect.innerHTML = '<option value="">-- Chọn dịch vụ khám --</option>' +
      db.services.map(s => `<option value="${s.id}">${s.name} (${s.price})</option>`).join('');
  }

  if (doctorSelect) {
    doctorSelect.innerHTML = '<option value="">-- Tùy chọn Bác sĩ khám --</option>' +
      db.doctors.map(d => `<option value="${d.id}">${d.name} - ${d.title}</option>`).join('');
  }
}

// --- BOOKING FORM & VALIDATION ---
function prefillBookingForm() {
  const currentUser = store.getCurrentUser();
  if (currentUser) {
    const nameInput = document.getElementById('bookingCustomerName');
    const phoneInput = document.getElementById('bookingPhone');
    if (nameInput && !nameInput.value) nameInput.value = currentUser.name;
    if (phoneInput && !phoneInput.value) phoneInput.value = currentUser.phone;
  }
}

function initBookingForm() {
  const form = document.getElementById('bookingForm');
  if (!form) return;

  // Set min datetime-local to current time
  const dateInput = document.getElementById('bookingDateTime');
  if (dateInput) {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    dateInput.min = now.toISOString().slice(0, 16);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validateBookingForm()) return;

    const db = store.getDb();
    const customerName = document.getElementById('bookingCustomerName').value.trim();
    const phone = document.getElementById('bookingPhone').value.trim();
    const email = document.getElementById('bookingEmail').value.trim();
    const petName = document.getElementById('bookingPetName').value.trim();
    const petSpecies = document.getElementById('bookingPetSpecies').value;
    const petAge = parseInt(document.getElementById('bookingPetAge').value) || 1;
    const serviceId = document.getElementById('bookingService').value;
    const doctorId = document.getElementById('bookingDoctor').value || "DOC-01";
    const dateTime = document.getElementById('bookingDateTime').value;
    const note = document.getElementById('bookingNote').value.trim();

    // Generate random code
    const appointmentCode = `DRM-${Math.floor(1000 + Math.random() * 9000)}`;

    const newAppointment = {
      id: `AP-${Date.now()}`,
      code: appointmentCode,
      customerName,
      phone,
      email,
      petName,
      petSpecies,
      petAge,
      serviceId,
      doctorId,
      dateTime,
      status: "PENDING",
      note,
      createdAt: new Date().toISOString()
    };

    db.appointments.unshift(newAppointment);
    store.saveDb(db);

    // Show Confirmation Modal
    showBookingConfirmation(newAppointment);

    // Reset Form
    form.reset();
  });
}

function validateBookingForm() {
  let isValid = true;

  const phoneInput = document.getElementById('bookingPhone');
  const phoneError = document.getElementById('phoneError');
  const phoneRegex = /^0\d{9}$/;

  if (!phoneRegex.test(phoneInput.value.trim())) {
    phoneInput.classList.add('error');
    phoneError.textContent = "Số điện thoại không hợp lệ (Phải đúng 10 chữ số, bắt đầu bằng 0).";
    isValid = false;
  } else {
    phoneInput.classList.remove('error');
    phoneError.textContent = "";
  }

  const customerName = document.getElementById('bookingCustomerName');
  const customerNameError = document.getElementById('customerNameError');
  if (customerName.value.trim().length < 2) {
    customerName.classList.add('error');
    customerNameError.textContent = "Vui lòng nhập họ tên đầy đủ.";
    isValid = false;
  } else {
    customerName.classList.remove('error');
    customerNameError.textContent = "";
  }

  const petName = document.getElementById('bookingPetName');
  const petNameError = document.getElementById('petNameError');
  if (!petName.value.trim()) {
    petName.classList.add('error');
    petNameError.textContent = "Vui lòng nhập tên thú cưng.";
    isValid = false;
  } else {
    petName.classList.remove('error');
    petNameError.textContent = "";
  }

  const service = document.getElementById('bookingService');
  const serviceError = document.getElementById('serviceError');
  if (!service.value) {
    service.classList.add('error');
    serviceError.textContent = "Vui lòng chọn dịch vụ khám.";
    isValid = false;
  } else {
    service.classList.remove('error');
    serviceError.textContent = "";
  }

  const dateTime = document.getElementById('bookingDateTime');
  const dateTimeError = document.getElementById('dateTimeError');
  if (!dateTime.value) {
    dateTime.classList.add('error');
    dateTimeError.textContent = "Vui lòng chọn thời gian khám.";
    isValid = false;
  } else {
    dateTime.classList.remove('error');
    dateTimeError.textContent = "";
  }

  return isValid;
}

function showBookingConfirmation(app) {
  const modal = document.getElementById('bookingSuccessModal');
  const codeEl = document.getElementById('modalAppCode');
  const detailsEl = document.getElementById('modalAppDetails');

  if (codeEl) codeEl.textContent = app.code;
  if (detailsEl) {
    const db = store.getDb();
    const service = db.services.find(s => s.id === app.serviceId);
    const doctor = db.doctors.find(d => d.id === app.doctorId);
    const formattedDate = new Date(app.dateTime).toLocaleString('vi-VN');

    detailsEl.innerHTML = `
      <p><strong>Khách hàng:</strong> ${app.customerName} (${app.phone})</p>
      <p><strong>Thú cưng:</strong> ${app.petName} (${app.petSpecies})</p>
      <p><strong>Dịch vụ:</strong> ${service ? service.name : 'Khám tổng quát'}</p>
      <p><strong>Bác sĩ:</strong> ${doctor ? doctor.name : 'Tự động phân công'}</p>
      <p><strong>Thời gian:</strong> ${formattedDate}</p>
    `;
  }

  modal.classList.add('active');
}

function closeBookingModal() {
  const modal = document.getElementById('bookingSuccessModal');
  modal.classList.remove('active');
  switchView('view-appointments');
}

// --- CUSTOMER LOOKUP WORKFLOW ---
function initCustomerLookup() {
  const searchAppBtn = document.getElementById('searchAppBtn');
  const searchRecordBtn = document.getElementById('searchRecordBtn');

  if (searchAppBtn) {
    searchAppBtn.addEventListener('click', handleCustomerAppointmentLookup);
  }
  if (searchRecordBtn) {
    searchRecordBtn.addEventListener('click', handleCustomerMedicalLookup);
  }
}

function handleCustomerAppointmentLookup() {
  const queryInput = document.getElementById('searchAppQuery');
  const query = queryInput ? queryInput.value.trim().toLowerCase() : '';
  const resultContainer = document.getElementById('appointmentResultsList');
  const db = store.getDb();
  const currentUser = store.getCurrentUser();

  let filtered = db.appointments;

  // Role based filtering
  if (currentUser && currentUser.role === 'CLIENT') {
    // Client sees only their own or specific query
    filtered = filtered.filter(a => a.phone === currentUser.phone);
  }

  if (query) {
    filtered = filtered.filter(a =>
      a.phone.includes(query) ||
      a.code.toLowerCase().includes(query) ||
      a.customerName.toLowerCase().includes(query)
    );
  }

  if (!resultContainer) return;

  if (filtered.length === 0) {
    resultContainer.innerHTML = `
      <div style="text-align: center; padding: 40px; color: var(--text-muted);">
        <p style="font-size: 2rem;">🔍</p>
        <p>Không tìm thấy lịch hẹn phù hợp.</p>
      </div>`;
    return;
  }

  resultContainer.innerHTML = filtered.map(app => {
    const service = db.services.find(s => s.id === app.serviceId);
    const doctor = db.doctors.find(d => d.id === app.doctorId);
    const dateFormatted = new Date(app.dateTime).toLocaleString('vi-VN');

    return `
      <div class="record-card">
        <div class="record-header">
          <div>
            <span class="badge badge-${app.status.toLowerCase()}">${getStatusLabel(app.status)}</span>
            <span style="font-weight: 800; font-size: 1.1rem; margin-left: 10px;">Mã: ${app.code}</span>
          </div>
          <div style="font-size: 0.85rem; color: var(--text-muted);">${dateFormatted}</div>
        </div>
        <div class="record-detail-grid">
          <div><strong>Chủ nuôi:</strong> ${app.customerName} (${app.phone})</div>
          <div><strong>Thú cưng:</strong> 🐾 ${app.petName} (${app.petSpecies})</div>
          <div><strong>Dịch vụ:</strong> ${service ? service.name : 'Khám bệnh'}</div>
          <div><strong>Bác sĩ đảm nhận:</strong> ${doctor ? doctor.name : 'Chờ phân công'}</div>
        </div>
        ${app.note ? `<div style="margin-top: 12px; font-size: 0.9rem; color: var(--text-muted);"><em>Ghi chú: ${app.note}</em></div>` : ''}
      </div>
    `;
  }).join('');
}

function handleCustomerMedicalLookup() {
  const queryInput = document.getElementById('searchRecordQuery');
  const query = queryInput ? queryInput.value.trim().toLowerCase() : '';
  const resultContainer = document.getElementById('medicalRecordsList');
  const db = store.getDb();
  const currentUser = store.getCurrentUser();

  let filtered = db.medicalRecords;

  // Role based filtering
  if (currentUser && currentUser.role === 'CLIENT') {
    filtered = filtered.filter(r => r.phone === currentUser.phone);
  }

  if (query) {
    filtered = filtered.filter(r =>
      r.phone.includes(query) ||
      r.appointmentCode.toLowerCase().includes(query) ||
      r.petName.toLowerCase().includes(query) ||
      r.customerName.toLowerCase().includes(query)
    );
  }

  if (!resultContainer) return;

  if (filtered.length === 0) {
    resultContainer.innerHTML = `
      <div style="text-align: center; padding: 40px; color: var(--text-muted);">
        <p style="font-size: 2rem;">📋</p>
        <p>Chưa có hồ sơ bệnh án nào trùng khớp.</p>
      </div>`;
    return;
  }

  resultContainer.innerHTML = filtered.map(rec => {
    return `
      <div class="record-card">
        <div class="record-header">
          <div class="pet-info-tag">
            <div class="pet-avatar">🐾</div>
            <div>
              <h3 style="font-size: 1.2rem; font-weight: 800; color: var(--primary-dark);">${rec.petName}</h3>
              <div style="font-size: 0.85rem; color: var(--text-muted);">${rec.petSpecies} | Chủ nuôi: ${rec.customerName} (${rec.phone})</div>
            </div>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 0.85rem; font-weight: 700; color: var(--primary-light);">Mã Lịch Khám: ${rec.appointmentCode}</div>
            <div style="font-size: 0.8rem; color: var(--text-muted);">Ngày khám: ${rec.recordDate}</div>
          </div>
        </div>
        <div style="margin-bottom: 12px;">
          <p><strong>Bác sĩ chẩn đoán:</strong> ${rec.doctorName}</p>
          <p><strong>Triệu chứng lâm sàng:</strong> ${rec.symptoms}</p>
          <p style="color: var(--primary); font-weight: 700;"><strong>Chẩn đoán:</strong> ${rec.diagnosis}</p>
          <p><strong>Chỉ định điều trị:</strong> ${rec.treatment}</p>
        </div>
        <div class="rx-box">
          <strong>💊 Đơn Thuốc & Liều Dùng:</strong>
          <pre style="font-family: inherit; font-size: 0.9rem; margin-top: 6px; white-space: pre-wrap;">${rec.prescription}</pre>
        </div>
        ${rec.followUpDate ? `
          <div style="margin-top: 12px; background: #FEF3C7; color: #92400E; padding: 10px 14px; border-radius: 8px; font-weight: 700; font-size: 0.9rem;">
            📅 Hẹn Tái Khám: ${rec.followUpDate} (${rec.doctorNotes || 'Kiểm tra lại sức khỏe'})
          </div>
        ` : ''}
      </div>
    `;
  }).join('');
}

// --- ADMIN & STAFF DASHBOARD ---
function initDashboard() {
  // Sidebar subtabs
  const sidebarBtns = document.querySelectorAll('[data-dash-tab]');
  sidebarBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      sidebarBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const targetTab = btn.getAttribute('data-dash-tab');
      document.querySelectorAll('.dash-subtab-content').forEach(c => c.style.display = 'none');

      const activeSubtab = document.getElementById(`dashTab-${targetTab}`);
      if (activeSubtab) activeSubtab.style.display = 'block';
    });
  });
}

function renderDashboardContent() {
  const currentUser = store.getCurrentUser();
  const db = store.getDb();
  if(!currentUser) return;
  const currentRole = currentUser.role;

  // Update Stats Counters
  const totalAppEl = document.getElementById('statTotalApp');
  const pendingAppEl = document.getElementById('statPendingApp');
  const checkedInEl = document.getElementById('statCheckedInApp');
  const completedEl = document.getElementById('statCompletedApp');

  if (totalAppEl) totalAppEl.textContent = db.appointments.length;
  if (pendingAppEl) pendingAppEl.textContent = db.appointments.filter(a => a.status === 'PENDING').length;
  if (checkedInEl) checkedInEl.textContent = db.appointments.filter(a => a.status === 'CHECKED_IN').length;
  if (completedEl) completedEl.textContent = db.appointments.filter(a => a.status === 'COMPLETED').length;

  // Render Admin Tables
  renderAdminAppointmentTable(currentRole);
  renderDoctorQueueTable(currentRole);
  renderUsersTable(currentRole);
}

function renderAdminAppointmentTable(currentRole) {
  const tableBody = document.getElementById('adminAppointmentsTableBody');
  if (!tableBody) return;

  const db = store.getDb();

  tableBody.innerHTML = db.appointments.map(app => {
    const service = db.services.find(s => s.id === app.serviceId);
    const doctor = db.doctors.find(d => d.id === app.doctorId);
    const formattedDate = new Date(app.dateTime).toLocaleString('vi-VN');

    let actionBtns = '';

    if (currentRole === 'RECEPTIONIST' || currentRole === 'ADMIN') {
      if (app.status === 'PENDING') {
        actionBtns += `<button onclick="updateAppointmentStatus('${app.id}', 'CONFIRMED')" class="btn btn-sm btn-outline">Xác Nhận</button> `;
        actionBtns += `<button onclick="updateAppointmentStatus('${app.id}', 'CANCELLED')" class="btn btn-sm btn-danger">Hủy</button>`;
      } else if (app.status === 'CONFIRMED') {
        actionBtns += `<button onclick="updateAppointmentStatus('${app.id}', 'CHECKED_IN')" class="btn btn-sm btn-success">Check-in</button>`;
      }
    }

    if (app.status === 'CHECKED_IN' && (currentRole === 'DOCTOR' || currentRole === 'ADMIN')) {
      actionBtns += `<button onclick="openMedicalRecordModal('${app.id}')" class="btn btn-sm btn-primary">Khám</button>`;
    }

    return `
      <tr>
        <td><strong>${app.code}</strong></td>
        <td>${app.customerName}<br><small style="color:var(--text-muted);">${app.phone}</small></td>
        <td>🐾 ${app.petName} (${app.petSpecies})</td>
        <td>${service ? service.name : ''}</td>
        <td>${doctor ? doctor.name : 'Chưa phân công'}</td>
        <td><small>${formattedDate}</small></td>
        <td><span class="badge badge-${app.status.toLowerCase()}">${getStatusLabel(app.status)}</span></td>
        <td>${actionBtns || '<small style="color:var(--text-muted);">---</small>'}</td>
      </tr>
    `;
  }).join('');
}

function renderDoctorQueueTable(currentRole) {
  const queueBody = document.getElementById('doctorQueueTableBody');
  if (!queueBody) return;

  const db = store.getDb();
  const checkedInApps = db.appointments.filter(a => a.status === 'CHECKED_IN');

  if (checkedInApps.length === 0) {
    queueBody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:var(--text-muted); padding: 20px;">Hiện tại không có bệnh nhân nào trong phòng chờ.</td></tr>`;
    return;
  }

  queueBody.innerHTML = checkedInApps.map(app => {
    const service = db.services.find(s => s.id === app.serviceId);
    const doctor = db.doctors.find(d => d.id === app.doctorId);

    let actionBtn = `<button onclick="openMedicalRecordModal('${app.id}')" class="btn btn-sm btn-accent" ${currentRole==='RECEPTIONIST'? 'disabled style="opacity:0.5" title="Chỉ bác sĩ mới có quyền khám"':''}>🩺 Khám & Lập Bệnh Án</button>`;

    return `
      <tr>
        <td><strong>${app.code}</strong></td>
        <td>🐾 ${app.petName} (${app.petSpecies}, ${app.petAge} tuổi)</td>
        <td>${app.customerName} (${app.phone})</td>
        <td>${service ? service.name : 'Khám bệnh'}</td>
        <td>${doctor ? doctor.name : 'Tất cả bác sĩ'}</td>
        <td>${actionBtn}</td>
      </tr>
    `;
  }).join('');
}

function renderUsersTable(currentRole) {
  const usersBody = document.getElementById('usersTableBody');
  if (!usersBody) return;

  const db = store.getDb();
  usersBody.innerHTML = db.users.map(u => `
    <tr>
      <td><strong>${u.id}</strong></td>
      <td>${u.name}</td>
      <td>${u.phone}</td>
      <td><span class="badge badge-confirmed">${getRoleName(u.role)}</span></td>
    </tr>
  `).join('');

  if (currentRole === 'ADMIN') {
    if(!document.getElementById('addStaffRow')) {
        usersBody.innerHTML += `
        <tr id="addStaffRow" style="background:#F1F5F9;">
            <td><strong>MỚI</strong></td>
            <td><input type="text" id="newStaffName" class="form-input" style="padding: 6px;" placeholder="Tên nhân viên"></td>
            <td><input type="text" id="newStaffPhone" class="form-input" style="padding: 6px;" placeholder="SĐT (Mật khẩu mặc định: 123456)"></td>
            <td>
                <select id="newStaffRole" class="form-select" style="padding: 6px; width:auto; display:inline-block;">
                    <option value="RECEPTIONIST">Lễ tân</option>
                    <option value="DOCTOR">Bác sĩ</option>
                    <option value="ADMIN">Admin</option>
                </select>
                <button onclick="addStaffAccount()" class="btn btn-sm btn-success">Thêm Mới</button>
            </td>
        </tr>`;
    }
  }
}

window.addStaffAccount = function() {
    const db = store.getDb();
    const name = document.getElementById('newStaffName').value.trim();
    const phone = document.getElementById('newStaffPhone').value.trim();
    const role = document.getElementById('newStaffRole').value;

    if(!name || !phone) {
        showToast('Vui lòng nhập đầy đủ tên và SĐT');
        return;
    }
    if (db.users.find(u => u.phone === phone)) {
        showToast('Số điện thoại đã tồn tại trong hệ thống');
        return;
    }

    db.users.push({
        id: `USR-${Date.now()}`,
        name,
        phone,
        password: "123", // default password
        role
    });

    store.saveDb(db);
    showToast(`Đã tạo tài khoản cho ${name} với quyền ${role}`);
    renderDashboardContent();
}

// --- APPOINTMENT ACTIONS ---
window.updateAppointmentStatus = function(appointmentId, newStatus) {
  const db = store.getDb();
  const app = db.appointments.find(a => a.id === appointmentId);
  if (app) {
    app.status = newStatus;
    store.saveDb(db);
    renderDashboardContent();
    showToast(`Đã cập nhật trạng thái lịch hẹn [${app.code}] thành ${getStatusLabel(newStatus)}.`);
  }
};

function getStatusLabel(status) {
  switch (status) {
    case 'PENDING': return 'Chờ Xác Nhận';
    case 'CONFIRMED': return 'Đã Xác Nhận';
    case 'CHECKED_IN': return 'Đang Chờ Khám';
    case 'COMPLETED': return 'Đã Khám Xong';
    case 'CANCELLED': return 'Đã Hủy';
    default: return status;
  }
}

// --- DOCTOR MEDICAL RECORD MODAL ---
window.openMedicalRecordModal = function(appointmentId) {
  const db = store.getDb();
  const app = db.appointments.find(a => a.id === appointmentId);
  if (!app) return;

  const modal = document.getElementById('medicalRecordModal');
  if (!modal) return;

  document.getElementById('mrAppId').value = app.id;
  document.getElementById('mrAppCode').value = app.code;
  document.getElementById('mrPetName').value = `${app.petName} (${app.petSpecies})`;
  document.getElementById('mrCustomerName').value = `${app.customerName} - ${app.phone}`;

  // Pre-fill doctor select
  const doctorSelect = document.getElementById('mrDoctorName');
  if (doctorSelect) {
    doctorSelect.innerHTML = db.doctors.map(d => `<option value="${d.name}">${d.name} (${d.title})</option>`).join('');
  }

  modal.classList.add('active');
};

window.closeMedicalRecordModal = function() {
  const modal = document.getElementById('medicalRecordModal');
  if (modal) modal.classList.remove('active');
};

window.saveMedicalRecord = function(e) {
  e.preventDefault();
  const db = store.getDb();

  const appId = document.getElementById('mrAppId').value;
  const app = db.appointments.find(a => a.id === appId);

  if (!app) return;

  const symptoms = document.getElementById('mrSymptoms').value.trim();
  const diagnosis = document.getElementById('mrDiagnosis').value.trim();
  const treatment = document.getElementById('mrTreatment').value.trim();
  const prescription = document.getElementById('mrPrescription').value.trim();
  const doctorName = document.getElementById('mrDoctorName').value;
  const followUpDate = document.getElementById('mrFollowUpDate').value;
  const doctorNotes = document.getElementById('mrDoctorNotes').value.trim();

  const nowFormatted = new Date().toLocaleString('vi-VN');

  const newRecord = {
    recordId: `MR-${Date.now()}`,
    appointmentCode: app.code,
    customerName: app.customerName,
    phone: app.phone,
    petName: app.petName,
    petSpecies: app.petSpecies,
    doctorName: doctorName,
    recordDate: nowFormatted,
    symptoms: symptoms,
    diagnosis: diagnosis,
    treatment: treatment,
    prescription: prescription,
    followUpDate: followUpDate,
    doctorNotes: doctorNotes
  };

  // 1. Add to medical records
  db.medicalRecords.unshift(newRecord);

  // 2. Mark appointment as completed
  app.status = 'COMPLETED';

  // 3. Save database
  store.saveDb(db);

  closeMedicalRecordModal();
  renderDashboardContent();
  showToast(`Tạo hồ sơ bệnh án thành công cho thú cưng [${app.petName}]!`);
};

// --- RENDER ALL VIEWS ---
function renderAllViews() {
  renderServicesGrid();
  renderDoctorsGrid();
}

function renderServicesGrid() {
  const container = document.getElementById('homeServicesGrid');
  if (!container) return;

  const db = store.getDb();
  container.innerHTML = db.services.map(s => `
    <div class="service-card">
      <div class="service-icon">${s.icon}</div>
      <h3 class="service-title">${s.name}</h3>
      <p class="service-desc">${s.desc}</p>
      <div class="service-price">
        <span>${s.price}</span>
        <button onclick="attemptSwitchView('view-booking'); document.getElementById('bookingService').value='${s.id}';" class="btn btn-sm btn-accent">Đặt Lịch</button>
      </div>
    </div>
  `).join('');
}

function renderDoctorsGrid() {
  const container = document.getElementById('aboutDoctorsGrid');
  if (!container) return;

  const db = store.getDb();
  container.innerHTML = db.doctors.map(d => `
    <div class="doctor-card">
      <div class="doctor-avatar-box">${d.avatar}</div>
      <h3 class="doctor-name">${d.name}</h3>
      <div class="doctor-title">${d.title}</div>
      <div class="doctor-spec">${d.spec}</div>
    </div>
  `).join('');
}

// --- TOAST NOTIFICATIONS ---
function showToast(message) {
  let toastContainer = document.getElementById('toastContainer');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toastContainer';
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
  }

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<span>🔔</span> <span>${message}</span>`;
  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(50px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// Ensure the reset function works correctly
window.resetSystemData = function() {
    if (confirm("Reset lại dữ liệu và đăng xuất?")) {
        store.resetStore();
    }
};
