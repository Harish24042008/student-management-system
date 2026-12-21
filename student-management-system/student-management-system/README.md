# Student Management System

A full-stack CRUD web application built to the attached SOP: HTML/CSS/JavaScript frontend, Spring Boot REST backend, and an H2 relational database.

## 1. Project Overview

The Student Management System lets a college administrator add, view, search, update, and delete student records through a browser UI backed by a REST API and a persistent database.

## 2. Problem Statement

Colleges and departments often track student records (name, email, roll number, department, year, phone) in spreadsheets, which are error-prone and hard to search or validate. This application replaces that with a validated, centralized, API-driven system.

## 3. Objectives

- Implement full CRUD (Create, Read, Update, Delete) for student records.
- Provide a REST API with client- and server-side validation.
- Persist data reliably in a relational database.
- Provide a responsive, usable web interface.
- Demonstrate testing of every endpoint, including failure cases.

## 4. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript (fetch API) |
| Backend | Spring Boot 3 (Java 17), Spring Web, Spring Data JPA, Bean Validation |
| Database | H2 (file-based, persistent) |
| API Testing | Postman collection (included) |
| Unit/Integration Testing | JUnit 5 + MockMvc |
| Version Control | Git |

## 5. System Architecture

```
Browser (HTML/CSS/JS, fetch)
        │  HTTP/JSON
        ▼
Spring Boot REST Controller  (StudentController)
        │
Service Layer                 (StudentService / StudentServiceImpl)
        │
Spring Data JPA Repository    (StudentRepository)
        │
H2 Database (file: backend/data/studentdb.mv.db)
```

## 6. Database / ER Design

Single entity: `students`

| Column | Type | Constraints |
|---|---|---|
| id | BIGINT | Primary key, auto-increment |
| first_name | VARCHAR(50) | NOT NULL |
| last_name | VARCHAR(50) | NOT NULL |
| email | VARCHAR | NOT NULL, UNIQUE, valid email format |
| roll_number | VARCHAR(20) | NOT NULL, UNIQUE |
| department | VARCHAR(100) | NOT NULL |
| year_of_study | INT | NOT NULL, 1–5 |
| phone | VARCHAR(10) | Optional, 10 digits if present |

```mermaid
erDiagram
    STUDENT {
        Long id PK
        String firstName
        String lastName
        String email UK
        String rollNumber UK
        String department
        Integer yearOfStudy
        String phone
    }
```

## 7. API Endpoints

| Operation | Method | Endpoint | Success | Failure |
|---|---|---|---|---|
| Create | POST | `/api/students` | 201 Created | 400 (validation), 409 (duplicate email/roll no.) |
| Read All | GET | `/api/students` | 200 OK | — |
| Search | GET | `/api/students?search=keyword` | 200 OK | — |
| Read One | GET | `/api/students/{id}` | 200 OK | 404 Not Found |
| Update | PUT | `/api/students/{id}` | 200 OK | 400, 404, 409 |
| Delete | DELETE | `/api/students/{id}` | 204 No Content | 404 Not Found |

Example request body (Create/Update):
```json
{
  "firstName": "Asha",
  "lastName": "Rao",
  "email": "asha.rao@example.com",
  "rollNumber": "ECE001",
  "department": "ECE",
  "yearOfStudy": 2,
  "phone": "9876543210"
}
```

Example validation error response (400):
```json
{
  "timestamp": "2026-09-16T10:15:00",
  "status": 400,
  "error": "Validation Failed",
  "messages": [
    "firstName: First name is required",
    "email: Email must be a valid email address"
  ]
}
```

## 8. CRUD Implementation Details

- **Create**: `StudentController.createStudent` → validates with `@Valid`, `StudentServiceImpl` checks for duplicate email/roll number before saving.
- **Read**: `getAllStudents` (with optional `?search=` for name filtering) and `getStudentById`.
- **Update**: `updateStudent` re-validates uniqueness (excluding the record's own id) before applying changes.
- **Delete**: `deleteStudent` verifies existence first, then removes the record.
- All write operations return the standard `ErrorResponse` shape on failure, handled centrally by `GlobalExceptionHandler`.

## 9. Validation

- **Client-side** (`app.js`): required-field checks, email pattern, year range 1–5, 10-digit phone pattern — shown inline under each field.
- **Server-side** (`Student.java` + Bean Validation): `@NotBlank`, `@Email`, `@Min`/`@Max`, `@Pattern`, enforced independently of the frontend.
- **Uniqueness**: email and roll number checked in the service layer; violations return HTTP 409.

## 10. Testing

Automated (`backend/src/test/.../StudentControllerTest.java`, JUnit 5 + MockMvc):
- Create with valid data → 201
- Create with missing/invalid fields → 400
- Create with duplicate email → 409
- Get all students → 200
- Get by valid id → 200; by invalid id → 404
- Update with valid data → 200; with invalid id → 404
- Delete with valid id → 204; with invalid id → 404

Run with:
```bash
cd backend
./mvnw test
```

Manual API testing: import `postman/StudentManagementSystem.postman_collection.json` into Postman. It includes the same valid/invalid/duplicate/missing-id cases listed above so you can verify against a running server and capture screenshots for submission.

## 11. Installation and Execution

**Prerequisites:** Java 17+, Maven (or use the included `mvnw` wrapper if you add one), a modern browser.

```bash
# 1. Start the backend (from the backend/ folder)
cd backend
mvn spring-boot:run
# API now runs at http://localhost:8080/api/students
# H2 console (optional, for inspecting the DB): http://localhost:8080/h2-console
#   JDBC URL: jdbc:h2:file:./data/studentdb   User: sa   Password: (blank)

# 2. Open the frontend
# Simply open frontend/index.html in a browser,
# or serve it (e.g. `npx serve frontend`) if your browser blocks local fetch.
```

> Note: this project was generated in a sandboxed environment without internet access, so dependencies have not been downloaded or build-tested here. On your machine, `mvn spring-boot:run` will download the Spring Boot dependencies on first run (internet required) and start the server normally.

## 12. Security & Quality Notes

- No secrets are hard-coded; the H2 credentials shown are for the local dev database only.
- Server-side validation is enforced independently of the frontend.
- JPA/Hibernate uses parameterized queries throughout (no raw SQL string concatenation).
- CORS is scoped to `/api/**` only (see `WebConfig.java`).

## 13. Challenges & Solutions

- **Frontend/backend on different origins** → solved with an explicit CORS configuration (`WebConfig`) rather than allowing all origins application-wide.
- **Duplicate records** → the database's UNIQUE constraints are backed by an explicit pre-save check in the service layer so the API returns a clean 409 with a readable message instead of a raw database exception.

## 14. Future Enhancements

- Add authentication/authorization (e.g., Spring Security + JWT) for admin-only access.
- Pagination and sorting for large student lists.
- Bulk import/export (CSV).
- Switch H2 to MySQL/PostgreSQL for production deployment.

## 15. Project Structure

```
student-management-system/
├── backend/                          # Spring Boot REST API
│   ├── pom.xml
│   └── src/
│       ├── main/java/com/sms/studentmanagement/
│       │   ├── StudentManagementApplication.java
│       │   ├── config/WebConfig.java
│       │   ├── controller/StudentController.java
│       │   ├── service/StudentService.java, StudentServiceImpl.java
│       │   ├── repository/StudentRepository.java
│       │   ├── model/Student.java
│       │   └── exception/ (ResourceNotFoundException, DuplicateResourceException,
│       │                   ErrorResponse, GlobalExceptionHandler)
│       ├── main/resources/application.properties
│       └── test/java/.../StudentControllerTest.java
├── frontend/                         # HTML/CSS/JS client
│   ├── index.html
│   ├── style.css
│   └── app.js
├── postman/
│   └── StudentManagementSystem.postman_collection.json
└── README.md
```
