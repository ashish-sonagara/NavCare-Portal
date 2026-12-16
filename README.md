# NavCare

**A web-based emergency patient information and family coordination portal.**

When someone is injured far from home, relatives often don't know *which hospital*, *which branch*, or *which ward* the patient is in. NavCare lets hospital staff register an emergency patient and record the exact hospital, branch and bed, so the family can see the right place, the patient's condition, and a one-tap Google Maps link to the correct branch.

> Based on the research paper *"NavCare: A Web-Based Emergency Patient Information and Family Coordination Portal – A Conceptual System Design"* (Ashish Sonagara, Ms. K. Ramya, Silver Oak University). The paper is a conceptual design; this repo is its working prototype. See [Implementation status](#implementation-status) for what is built vs. what is still design-only.

---

## Why NavCare

| Problem (from the paper) | How NavCare addresses it |
|---|---|
| **Identification**: similarly named branches send families to the wrong place | Every patient record stores hospital name, branch name and a Google Maps link to the exact branch |
| **Fragmentation**: answers are scattered across desks, calls and map apps | One screen for location, condition, ward/bed and surgery status |
| **Authorization**: only the right relative should see the data | Role-based panels (Admin / Staff / Family); a patient is visible only to the staff member who registered them |

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Angular 21 (standalone components, signals, lazy-loaded routes, reactive forms), RxJS, SCSS |
| Backend | Spring Boot 3.5.6, Java 21, Spring Web, Spring Data JPA, Spring Security (BCrypt), Bean Validation, Lombok |
| Database | MySQL (`navcare_portal`), schema auto-managed by Hibernate (`ddl-auto: update`) |

```
navcare/
├── frontend/   Angular 21 app (http://localhost:4200)
└── backend/    Spring Boot REST API (http://localhost:8181)
```

## Roles and screens

| Role | Lands on | What they can do |
|---|---|---|
| **Admin** | `/admin/staff` | Sign up, then add, edit, search and page through hospital staff |
| **Staff** | `/staff/patients` | Register, edit, delete, search and page through their own patients |
| **Family (`PATIENT` role)** | `/user` | Read-only view of the linked patient (**panel is a stub, see status below**) |

Other pages: `/login`, `/sign-up` (creates an **Admin** account), `/about-navcare`.

**Patient record fields:** name, age, gender, optional patient phone, ward, bed number, condition (`STABLE`, `SERIOUS`, `CRITICAL`, `RECOVERING`, `DISCHARGED`), surgery required, injury description, family contact name and phone, hospital, optional branch, Google Maps link, admitted-at timestamp.

## Getting started

### Prerequisites
- JDK 21 and Maven
- Node.js 20+ and npm
- MySQL running locally

### 1. Database
```sql
CREATE DATABASE navcare_portal;
```
Update `spring.datasource.username` / `password` in `backend/src/main/resources/application.yml` to match your local MySQL. Tables are created automatically on first run.

### 2. Backend (port **8181**)
```bash
cd backend
mvn spring-boot:run
```

### 3. Frontend (port **4200**)
```bash

### 3. Frontend (port **4200**)
```bash
cd frontend
npm install
npm start
```
The frontend calls the API directly at `environment.serverUrl` (`http://localhost:8181/`, see `frontend/src/app/environment.ts`). CORS on the backend allows `http://localhost:4200`.

### 4. First login
There are **no seeded demo accounts**. Create them in this order:
1. Open `http://localhost:4200/sign-up` and register an **Admin** account.
2. Log in as the Admin and add a **Staff** member from the Admin Panel.
3. Log in as that Staff member and register patients.

Login uses **username + password** (not email).

## API overview

All responses use the same envelope: `{ message, data, httpCode, success }`. List endpoints return `data: { pageNo, totalRecords, records }` and accept `pageNo` (starts at 1), `pageSize` and optional `searchText`.

**Authentication**
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/authentication/registerAdmin` | Create an admin account |
| POST | `/authentication/login` | Log in (admin or staff) |

**Admin**
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/admin/staff/staffList?adminID=` | Paged, searchable staff list |
| GET | `/admin/staff/{staffID}` | Get one staff member |
| POST | `/admin/staff/addStaff` | Add staff |
| PUT | `/admin/staff/{staffID}` | Update staff |

**Staff**
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/staff/patient/patientList?staffID=` | Paged list; search by patient or family name and phone |
| GET | `/staff/patient/{patientID}?staffID=` | Get one patient |
| POST | `/staff/patient/addPatient` | Register patient |
| PUT | `/staff/patient/{patientID}` | Update patient |
| DELETE | `/staff/patient/{patientID}?staffID=` | Delete patient |
The frontend calls the API directly at `environment.serverUrl` (`http://localhost:8181/`, see `frontend/src/app/environment.ts`). CORS on the backend allows `http://localhost:4200`.

### 4. First login
There are **no seeded demo accounts**. Create them in this order:
1. Open `http://localhost:4200/sign-up` and register an **Admin** account.
2. Log in as the Admin and add a **Staff** member from the Admin Panel.
3. Log in as that Staff member and register patients.

Login uses **username + password** (not email).

## API overview

All responses use the same envelope: `{ message, data, httpCode, success }`. List endpoints return `data: { pageNo, totalRecords, records }` and accept `pageNo` (starts at 1), `pageSize` and optional `searchText`.

**Authentication**
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/authentication/registerAdmin` | Create an admin account |
| POST | `/authentication/login` | Log in (admin or staff) |

**Admin**
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/admin/staff/staffList?adminID=` | Paged, searchable staff list |
| GET | `/admin/staff/{staffID}` | Get one staff member |
| POST | `/admin/staff/addStaff` | Add staff |
| PUT | `/admin/staff/{staffID}` | Update staff |

**Staff**
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/staff/patient/patientList?staffID=` | Paged list; search by patient or family name and phone |
| GET | `/staff/patient/{patientID}?staffID=` | Get one patient |
| POST | `/staff/patient/addPatient` | Register patient |
| PUT | `/staff/patient/{patientID}` | Update patient |
| DELETE | `/staff/patient/{patientID}?staffID=` | Delete patient |

## Project structure

```
backend/src/main/java/com/navcare/
├── config/       SecurityConfig (CORS, BCrypt, route rules)
├── controller/   Auth, Admin, Staff controllers + GlobalExceptionHandler
├── service/      AuthService, AdminService, StaffService
├── repository/   AdminDAO, StaffDAO, PatientDAO
├── model/        Admin, Staff, Patient, Role, PatientCondition
└── dto/          Request/response DTOs with validation, ApiResponse, PageResponse

frontend/src/app/
├── core/         guards (auth, role), interceptor, API/session/toast services
├── layout/       header
├── shared/       app-input, toast, pipes, shared styles
└── features/     auth, admin, staff, user, about-navcare  (each lazy-loaded)
```

**Adding a sidebar item:** edit the `nav` array and add the child route in `frontend/src/app/features/<role>/<role>.routes.ts`.

## Implementation status

The paper describes the full design; the prototype covers the core of it.

| Capability | Status |
|---|---|
| Staff registers emergency patient with hospital, branch, ward, bed | Built |
| Family contact captured per patient | Built |
| Condition, injuries, surgery-required flag | Built |
| Google Maps navigation link to the exact branch | Built (stored; family-side button pending the user panel) |
| Role-based panels (Admin / Staff) with route guards | Built (frontend guards) |
| Admin manages staff; staff manage only their own patients | Built |
| BCrypt password hashing, input validation, paged search | Built |
| Family panel showing the patient's details | **In progress** (component is a stub) |
| JWT authentication and server-side authorization | **In progress** (`jjwt` and config exist, `/admin/**` and `/staff/**` are still open, and endpoints take `adminID` / `staffID` as request params) |
| Secure expiring family link by email, plus one-time code | Design only |
| Digital consent requests (Pending / Consented / Declined / Expired / Withdrawn) | Design only |
| Per-update visibility flag for what the family may see | Design only |
| Audit log, link revocation, hospital/branch as separate entities | Design only |
| Automated tests | Not yet (only the default context-load test) |

## Security notes

This is a development prototype and **must not hold real patient data yet**.

- Admin and staff endpoints are not yet protected by JWT. Identity is currently passed by the client.
- The default JWT secret and database password in `application.yml` are dev-only. Override with the `JWT_SECRET` environment variable and your own DB credentials.
- The paper's own limitations apply: digital consent supplements, and does not replace, a hospital's formal consent process; production use needs legal, privacy and clinical review.

## Roadmap

Wire up JWT end to end, build the family panel, email the secure patient link with expiry and OTP, add the consent workflow, audit logging, multilingual UI, and SMS/WhatsApp notifications (see Sections XVIII and XIV of the paper).

## Authors

Ashish Sonagara and Ms. K. Ramya, Department of Computer Engineering, Silver Oak University.
