// ============================================================
// Student Management System — Frontend logic
// Talks to the Spring Boot REST API at API_BASE via fetch()
// ============================================================

const API_BASE = "http://localhost:8080/api/students";

const tableBody = document.getElementById("studentTableBody");
const emptyState = document.getElementById("emptyState");
const alertBox = document.getElementById("alertBox");

const studentModal = document.getElementById("studentModal");
const modalTitle = document.getElementById("modalTitle");
const studentForm = document.getElementById("studentForm");

const confirmModal = document.getElementById("confirmModal");
let pendingDeleteId = null;

const searchInput = document.getElementById("searchInput");

// ---------- Utility: alerts ----------
function showAlert(message, type = "success") {
  alertBox.textContent = message;
  alertBox.className = `alert ${type}`;
  alertBox.classList.remove("hidden");
  setTimeout(() => alertBox.classList.add("hidden"), 4000);
}

// ---------- Utility: field errors ----------
function clearFieldErrors() {
  document.querySelectorAll(".field-error").forEach(el => (el.textContent = ""));
  document.querySelectorAll(".form-row input").forEach(el => el.classList.remove("invalid"));
}

function setFieldError(fieldId, message) {
  const errEl = document.getElementById(`err-${fieldId}`);
  const inputEl = document.getElementById(fieldId);
  if (errEl) errEl.textContent = message;
  if (inputEl) inputEl.classList.add("invalid");
}

// ---------- Client-side validation ----------
function validateForm(data) {
  clearFieldErrors();
  let valid = true;

  if (!data.firstName.trim()) { setFieldError("firstName", "First name is required"); valid = false; }
  if (!data.lastName.trim()) { setFieldError("lastName", "Last name is required"); valid = false; }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!data.email.trim() || !emailPattern.test(data.email)) {
    setFieldError("email", "Enter a valid email address");
    valid = false;
  }

  if (!data.rollNumber.trim()) { setFieldError("rollNumber", "Roll number is required"); valid = false; }
  if (!data.department.trim()) { setFieldError("department", "Department is required"); valid = false; }

  if (!data.yearOfStudy || data.yearOfStudy < 1 || data.yearOfStudy > 5) {
    setFieldError("yearOfStudy", "Year must be between 1 and 5");
    valid = false;
  }

  if (data.phone && !/^[0-9]{10}$/.test(data.phone)) {
    setFieldError("phone", "Phone must be exactly 10 digits");
    valid = false;
  }

  return valid;
}

// ---------- API calls ----------
async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!response.ok) {
    let errBody;
    try {
      errBody = await response.json();
    } catch (e) {
      throw new Error(`Request failed with status ${response.status}`);
    }
    const messages = errBody.messages ? errBody.messages.join(", ") : (errBody.error || "Request failed");
    const error = new Error(messages);
    error.status = response.status;
    error.body = errBody;
    throw error;
  }

  if (response.status === 204) return null;
  return response.json();
}

async function fetchStudents(search = "") {
  const url = search ? `${API_BASE}?search=${encodeURIComponent(search)}` : API_BASE;
  return apiRequest(url);
}

async function createStudent(data) {
  return apiRequest(API_BASE, { method: "POST", body: JSON.stringify(data) });
}

async function updateStudent(id, data) {
  return apiRequest(`${API_BASE}/${id}`, { method: "PUT", body: JSON.stringify(data) });
}

async function deleteStudentApi(id) {
  return apiRequest(`${API_BASE}/${id}`, { method: "DELETE" });
}

// ---------- Rendering ----------
function renderStudents(students) {
  tableBody.innerHTML = "";

  if (!students || students.length === 0) {
    emptyState.classList.remove("hidden");
    return;
  }
  emptyState.classList.add("hidden");

  students.forEach(s => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${escapeHtml(s.rollNumber)}</td>
      <td>${escapeHtml(s.firstName)} ${escapeHtml(s.lastName)}</td>
      <td>${escapeHtml(s.email)}</td>
      <td>${escapeHtml(s.department)}</td>
      <td>${s.yearOfStudy}</td>
      <td>${escapeHtml(s.phone || "—")}</td>
      <td class="actions-cell">
        <button class="btn btn-secondary" data-action="edit" data-id="${s.id}">Edit</button>
        <button class="btn btn-danger" data-action="delete" data-id="${s.id}">Delete</button>
      </td>
    `;
    tableBody.appendChild(row);
  });
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

async function loadStudents(search = "") {
  try {
    const students = await fetchStudents(search);
    renderStudents(students);
  } catch (err) {
    showAlert(`Failed to load students: ${err.message}`, "error");
  }
}

// ---------- Modal handling ----------
function openAddModal() {
  modalTitle.textContent = "Add Student";
  studentForm.reset();
  document.getElementById("studentId").value = "";
  clearFieldErrors();
  studentModal.classList.remove("hidden");
}

function openEditModal(student) {
  modalTitle.textContent = "Edit Student";
  document.getElementById("studentId").value = student.id;
  document.getElementById("firstName").value = student.firstName;
  document.getElementById("lastName").value = student.lastName;
  document.getElementById("email").value = student.email;
  document.getElementById("rollNumber").value = student.rollNumber;
  document.getElementById("department").value = student.department;
  document.getElementById("yearOfStudy").value = student.yearOfStudy;
  document.getElementById("phone").value = student.phone || "";
  clearFieldErrors();
  studentModal.classList.remove("hidden");
}

function closeModal() {
  studentModal.classList.add("hidden");
}

// ---------- Event wiring ----------
document.getElementById("addBtn").addEventListener("click", openAddModal);
document.getElementById("cancelBtn").addEventListener("click", closeModal);

studentForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const data = {
    firstName: document.getElementById("firstName").value,
    lastName: document.getElementById("lastName").value,
    email: document.getElementById("email").value,
    rollNumber: document.getElementById("rollNumber").value,
    department: document.getElementById("department").value,
    yearOfStudy: parseInt(document.getElementById("yearOfStudy").value, 10),
    phone: document.getElementById("phone").value,
  };

  if (!validateForm(data)) return;

  const id = document.getElementById("studentId").value;

  try {
    if (id) {
      await updateStudent(id, data);
      showAlert("Student updated successfully");
    } else {
      await createStudent(data);
      showAlert("Student created successfully");
    }
    closeModal();
    loadStudents(searchInput.value.trim());
  } catch (err) {
    showAlert(err.message, "error");
  }
});

// Row action delegation (Edit / Delete)
tableBody.addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const id = btn.dataset.id;

  if (btn.dataset.action === "edit") {
    try {
      const student = await apiRequest(`${API_BASE}/${id}`);
      openEditModal(student);
    } catch (err) {
      showAlert(err.message, "error");
    }
  }

  if (btn.dataset.action === "delete") {
    pendingDeleteId = id;
    confirmModal.classList.remove("hidden");
  }
});

document.getElementById("confirmCancelBtn").addEventListener("click", () => {
  pendingDeleteId = null;
  confirmModal.classList.add("hidden");
});

document.getElementById("confirmDeleteBtn").addEventListener("click", async () => {
  if (!pendingDeleteId) return;
  try {
    await deleteStudentApi(pendingDeleteId);
    showAlert("Student deleted successfully");
    loadStudents(searchInput.value.trim());
  } catch (err) {
    showAlert(err.message, "error");
  } finally {
    pendingDeleteId = null;
    confirmModal.classList.add("hidden");
  }
});

// Search
document.getElementById("searchBtn").addEventListener("click", () => {
  loadStudents(searchInput.value.trim());
});
document.getElementById("clearSearchBtn").addEventListener("click", () => {
  searchInput.value = "";
  loadStudents();
});
searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") loadStudents(searchInput.value.trim());
});

// Close modals when clicking the dark overlay
[studentModal, confirmModal].forEach(overlay => {
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) overlay.classList.add("hidden");
  });
});

// ---------- Initial load ----------
loadStudents();
