<div align="center">

# NavCare

### Emergency Patient Information & Family Coordination Portal

A web-based platform that helps hospital staff record emergency patient details and helps families identify the correct hospital, branch, and in-hospital location.

[**Live Demo**](https://navcare-emergency-portal.vercel.app) · [**Report a Bug**](../../issues) · [**Request a Feature**](../../issues)

<sub>⏳ The backend runs on a free hosting tier, so the first load may take up to 1 minute while the server wakes up. After that, it works normally.</sub>

</div>

---

## Overview

When a person is injured away from home, their family may not know which hospital received them, which branch they were taken to, or where they are located inside the facility. Information is often scattered across phone calls and different hospital desks, making it difficult for relatives to get a clear and reliable update.

**NavCare** is an emergency patient information and family coordination portal designed to bring these essential details together.

Hospital administrators can manage staff accounts, while hospital staff can register emergency patients and maintain their admission details. A family-facing page allows relatives to view the available patient information and navigate to the hospital using the location details provided by staff.

The project is based on the research paper _“NavCare: A Web-Based Emergency Patient Information and Family Coordination Portal – A Conceptual System Design”_ by Ashish Sonagara and Ms. K. Ramya (Department of Computer Engineering, Silver Oak University), published in the _Journal of Advance and Future Research_ (JAAFR), Vol. 4, Issue 10, October 2026, ISSN 2984-889X.

> **Project status:** This repository contains a working software prototype based on the research concept. It is not a hospital-certified product and must not be used to store real patient information or support clinical decisions.

## Live Demo

| Component   | Link                                        |
| ----------- | ------------------------------------------- |
| Frontend    | https://navcare-emergency-portal.vercel.app |
| Backend API | https://navcare-api.onrender.com            |

The frontend is deployed on Vercel and the backend API is configured for Render. The availability of the live demo depends on the hosting services and their deployment configuration.

---

## The Problem NavCare Addresses

| Challenge                    | NavCare's approach                                                                                                                       |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| **Hospital identification**  | Stores the hospital and branch information associated with the patient.                                                                  |
| **Location confusion**       | Records ward and bed details, along with a navigation link to the hospital.                                                              |
| **Fragmented communication** | Brings patient, admission, family-contact, and hospital details into a single workflow.                                                  |
| **Role separation**          | Provides separate Admin and Staff areas, with access rules enforced by the backend.                                                      |
| **Family updates**           | Provides a family-facing patient page and sends notifications when a patient is registered, subject to email and WhatsApp configuration. |

## Features

### Administrator

- Register an administrator account.
- Add and update hospital staff accounts.
- View staff records with pagination and search.
- Access an administrator-specific dashboard and staff-management area.

### Hospital Staff

- Sign in through the staff login flow.
- Register emergency patients.
- View, search, and paginate through patient records belonging to the signed-in staff member.
- Update patient and admission information.
- Delete patient records.
- Record patient condition, injury description, surgery-required status, hospital, branch, ward, bed, and family-contact details.

### Family

- Open a patient-specific family page without creating a separate account.
- View the patient and admission information returned by the family endpoint.
- View hospital and branch information and use the available map/navigation link.
- See refreshed patient information; the family page periodically requests the latest patient data.

### Notifications and integrations

- Send a patient-registration email through Spring Boot Mail when SMTP credentials are configured.
- Trigger a WhatsApp template-message notification through the Meta WhatsApp Cloud API when the integration is configured.
- Execute notification handlers after the patient-creation transaction commits, so notification failure does not roll back the patient record.

### Application and API

- JWT-based authentication for administrator and staff sessions.
- Backend role checks for protected Admin and Staff API routes.
- BCrypt password hashing.
- Request validation and centralized API error handling.
- Pagination and searchable list endpoints.
- Configurable CORS origins and environment-based deployment settings.

---

## Technology Stack

| Layer         | Technologies                              |
| ------------- | ----------------------------------------- |
| Frontend      | Angular 21, TypeScript, RxJS, HTML, SCSS  |
| Backend       | Java 21, Spring Boot 3.5.6                |
| API           | Spring Web, REST                          |
| Security      | Spring Security, JWT (JJWT), BCrypt       |
| Persistence   | Spring Data JPA, Hibernate                |
| Database      | MySQL                                     |
| Notifications | Spring Boot Mail, Meta WhatsApp Cloud API |
| Build tools   | Maven, npm, Angular CLI                   |
| Deployment    | Vercel (frontend), Render (backend)       |

---

## Architecture

NavCare follows a three-tier web application architecture.

```text
                   ┌───────────────────────────┐
                   │       Angular Client      │
                   │                           │
                   │  Admin  |  Staff  | Family│
                   └─────────────┬─────────────┘
                                 │ HTTPS / REST
                                 ▼
                   ┌───────────────────────────┐
                   │    Spring Boot Backend   │
                   │                           │
                   │ Controllers and Services │
                   │ JWT / Role Authorization  │
                   │ Validation and Logic      │
                   └─────────────┬─────────────┘
                                 │ JPA / Hibernate
                                 ▼
                   ┌───────────────────────────┐
                   │        MySQL DB           │
                   │ Admin / Staff / Patients  │
                   └───────────────────────────┘

                       Notification Services
                    ┌──────────┴───────────┐
                    ▼                      ▼
               Email / SMTP         WhatsApp Cloud API
```

### Request flow

1. An administrator creates an account and signs in.
2. The administrator creates staff accounts.
3. Hospital staff sign in and register an emergency patient.
4. The backend validates the request and stores the patient record in MySQL.
5. After the database transaction commits, configured email and WhatsApp notification handlers are triggered.
6. A family member can open the family-facing patient page to view the information exposed by the family endpoint.

---

## Application Roles and Routes

| Role   | Frontend route               | Responsibilities                           |
| ------ | ---------------------------- | ------------------------------------------ |
| Public | `/login`                     | Sign in                                    |
| Public | `/sign-up`                   | Register the initial Admin account         |
| Public | `/about-navcare`             | Learn about the project                    |
| Admin  | `/admin/...`                 | Manage staff accounts                      |
| Staff  | `/staff/...`                 | Manage assigned patient records            |
| Family | `/family/patient/:patientID` | View a patient's family-facing information |

The frontend uses route guards to control access to the Admin and Staff sections. The backend independently enforces role-based access on protected API routes.

---

## Repository Structure

```text
NavCare-Portal/
│
├── backend/
│   ├── src/main/java/com/navcare/
│   │   ├── config/          # Security, CORS, WhatsApp configuration
│   │   ├── controller/      # REST API controllers and exception handler
│   │   ├── dto/              # Request and response DTOs
│   │   ├── model/            # JPA entities and enums
│   │   ├── repository/       # Spring Data repositories
│   │   ├── security/         # JWT filter, service, authenticated user
│   │   └── service/          # Business logic and notification services
│   ├── src/main/resources/
│   │   └── application.yml   # Backend configuration
│   ├── .env.example          # Example deployment environment variables
│   ├── Dockerfile
│   └── pom.xml
│
├── frontend/
│   ├── src/app/
│   │   ├── core/             # Guards, interceptors, shared services
│   │   ├── features/
│   │   │   ├── auth/         # Login and Admin registration
│   │   │   ├── admin/        # Staff management
│   │   │   ├── staff/        # Patient management
│   │   │   ├── user/         # Family-facing patient page
│   │   │   └── about-navcare/
│   │   ├── layout/           # Application layout
│   │   └── shared/           # Reusable UI components and styles
│   ├── public/
│   ├── angular.json
│   └── package.json
│
└── README.md
```

---

## Getting Started

Follow these steps to run NavCare locally.

### Prerequisites

Install the following:

- **Java 21** (JDK)
- **Maven** (or use the Maven wrapper if one is added to the project)
- **Node.js 20 or later** and npm
- **MySQL 8 or a compatible MySQL server**
- **Git**

### 1. Clone the repository

```bash
git clone https://github.com/ashish-sonagara/NavCare-Portal.git
cd NavCare-Portal
```

Replace the repository URL with the actual URL of your GitHub repository.

### 2. Configure the database

Start MySQL and create the database:

```sql
CREATE DATABASE navcare_portal;
```

The backend uses the following environment variables, with local-development defaults defined in `backend/src/main/resources/application.yml`:

| Variable                        | Purpose                                                                    |
| ------------------------------- | -------------------------------------------------------------------------- |
| `DB_URL`                        | JDBC URL, e.g. `jdbc:mysql://localhost:3306/navcare_portal`                |
| `DB_USERNAME`                   | MySQL username                                                             |
| `DB_PASSWORD`                   | MySQL password                                                             |
| `JWT_SECRET`                    | Base64-encoded JWT signing secret                                          |
| `CORS_ALLOWED_ORIGINS`          | Allowed frontend origin(s), comma-separated                                |
| `FAMILY_LINK_BASE_URL`          | Frontend base URL used to build family page links                          |
| `GMAIL_USERNAME`                | SMTP sender Gmail address                                                  |
| `GMAIL_APP_PASSWORD`            | Gmail App Password                                                         |
| `WHATSAPP_ACCESS_TOKEN`         | Meta WhatsApp Cloud API access token                                       |
| `WHATSAPP_API_VERSION`          | Graph API version; defaults to the configured version in `application.yml` |
| `WHATSAPP_TEMPLATE_NAME`        | Approved WhatsApp message template name                                    |
| `WHATSAPP_TEMPLATE_LANGUAGE`    | WhatsApp template language code                                            |
| `WHATSAPP_DEFAULT_COUNTRY_CODE` | Country calling code without `+`; defaults to `91`                         |

For local development, update the datasource username and password in `application.yml`, or export the corresponding environment variables before starting the backend.

**Generate a JWT secret** (do not reuse the development default in production):

```bash
openssl rand -base64 48
```

Set the generated value as `JWT_SECRET`.

### 3. Configure and run the backend

From the repository root:

```bash
cd backend
mvn spring-boot:run
```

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

The Angular development server starts on:

```text
http://localhost:4200
```

The development environment currently points the frontend API client to `http://localhost:8181/`. If your backend runs on a different address, update `frontend/src/app/environment.ts`.

### 5. Create the first accounts

There are no seeded demo accounts in the repository.

1. Open `http://localhost:4200/sign-up`.
2. Register the initial Admin account.
3. Sign in as Admin.
4. Create a Staff account from the Admin area.
5. Sign in as Staff and register a patient.

**Note:** Login uses the username and password configured for the account.

---

## API Overview

The backend exposes REST endpoints under the following route groups.

### Authentication

| Method | Endpoint                        | Description                                          |
| ------ | ------------------------------- | ---------------------------------------------------- |
| `POST` | `/authentication/registerAdmin` | Register an Admin account                            |
| `POST` | `/authentication/login`         | Authenticate an Admin or Staff user and obtain a JWT |

### Admin

| Method | Endpoint                 | Description                            |
| ------ | ------------------------ | -------------------------------------- |
| `GET`  | `/admin/staff/staffList` | Get a paginated, searchable staff list |
| `GET`  | `/admin/staff/{staffID}` | Get a staff record                     |
| `POST` | `/admin/staff/addStaff`  | Create a staff account                 |
| `PUT`  | `/admin/staff/{staffID}` | Update a staff account                 |

### Staff

| Method   | Endpoint                     | Description                                   |
| -------- | ---------------------------- | --------------------------------------------- |
| `GET`    | `/staff/patient/patientList` | Get the signed-in staff member's patient list |
| `GET`    | `/staff/patient/{patientID}` | Get a patient record                          |
| `POST`   | `/staff/patient/addPatient`  | Register an emergency patient                 |
| `PUT`    | `/staff/patient/{patientID}` | Update a patient record                       |
| `DELETE` | `/staff/patient/{patientID}` | Delete a patient record                       |

### Family

| Method | Endpoint                      | Description                                    |
| ------ | ----------------------------- | ---------------------------------------------- |
| `GET`  | `/family/patient/{patientID}` | Retrieve the family-facing patient information |

List endpoints support pagination through `pageNo` and `pageSize`, and support the optional `searchText` parameter where applicable.

A typical paginated request looks like:

```http
GET /staff/patient/patientList?pageNo=1&pageSize=10&searchText=amit
```

Protected Admin and Staff endpoints require a valid JWT in the request's `Authorization` header:

```http
Authorization: Bearer <JWT>
```

API responses use a common response structure containing `message`, `data`, `httpCode`, and `success`.

---

## Notification Configuration

### Email

The backend uses Spring Boot Mail with Gmail SMTP configuration.

Set `GMAIL_USERNAME` and `GMAIL_APP_PASSWORD` in the backend environment. Use a Gmail App Password rather than your normal account password. Email notification is triggered after a patient record is successfully committed.

### WhatsApp

The backend integrates with the Meta WhatsApp Cloud API using Spring's `RestClient`.

Configure the WhatsApp access token and approved template settings using environment variables. The configured template must exist in the connected WhatsApp Business account and satisfy Meta's template and messaging policies.

Never commit access tokens, app passwords, or other credentials to the repository.

---

## Deployment

The current demo uses:

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MySQL-compatible hosted database

### Frontend deployment

1. Import the GitHub repository into Vercel.
2. Set the project root directory to `frontend`.
3. Configure the production API URL in `frontend/src/app/environment.prod.ts`.
4. Set `serverUrl` to the deployed backend base URL, including the trailing slash.
5. Set `clientUrl` to the deployed frontend URL, including the trailing slash.
6. Deploy the application.

Example:

```typescript
export const environment = {
  production: true,
  serverUrl: "https://your-backend-service.onrender.com/",
  clientUrl: "https://your-frontend-domain.vercel.app/",
};
```

### Backend deployment

1. Create a backend web service on Render and connect the repository.
2. Set the backend root directory to `backend`.
3. Configure the build and start commands for the Maven/Spring Boot application.
4. Add the required environment variables from `backend/.env.example` in the hosting dashboard.
5. Set `CORS_ALLOWED_ORIGINS` to the deployed frontend origin.
6. Set `FAMILY_LINK_BASE_URL` to the deployed frontend URL.
7. Connect a persistent, hosted MySQL database and configure `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD`.

Do not put production credentials in `application.yml` or commit them to Git.

---

## Important Security and Privacy Notes

NavCare handles information that may be sensitive. The current prototype is intended for demonstration and development, not real clinical use.

- Admin and Staff API routes use JWT authentication and backend role checks.
- Passwords are hashed using BCrypt.
- The family endpoint is currently public and addressed using a patient ID. It is **not yet protected by a cryptographically random, expiring, revocable family-access token or an OTP verification flow**.
- Do not expose real patient information through the public demo.
- Use HTTPS in deployed environments and keep database credentials, JWT secrets, SMTP credentials, and WhatsApp tokens outside source control.
- A production deployment would require a security assessment, stronger family identity verification, appropriate audit logging, data-retention controls, legal and privacy review, and clinical governance.
- Digital consent, if implemented in a future version, must not replace the hospital's legally required informed-consent process or clinical judgment.

---

## Implementation Status

The research paper describes a broader conceptual system. The repository implements a subset as a working prototype.

| Capability                                                                  | Current status                                                       |
| --------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Angular web application with Admin, Staff, and Family routes                | Implemented                                                          |
| Admin registration and login                                                | Implemented                                                          |
| Admin staff management                                                      | Implemented                                                          |
| Staff patient registration, listing, search, update, and deletion           | Implemented                                                          |
| Patient condition, injury, surgery, hospital, branch, ward, and bed details | Implemented                                                          |
| JWT authentication for Admin and Staff                                      | Implemented                                                          |
| Backend role-based protection for Admin and Staff APIs                      | Implemented                                                          |
| BCrypt password hashing and request validation                              | Implemented                                                          |
| Family-facing patient details page                                          | Implemented; currently public by patient ID                          |
| Family page periodic refresh                                                | Implemented                                                          |
| Email notification after patient registration                               | Implemented; requires SMTP configuration                             |
| WhatsApp template notification after patient registration                   | Implemented; requires valid Meta configuration and approved template |
---

## Research Background

NavCare originated as a conceptual system design exploring the coordination gap between emergency hospital admission and family communication.

The research paper discusses:

- Emergency patient and hospital-branch identification.
- Family and caregiver access to permitted patient information.
- Hospital navigation and in-hospital location.
- Digital consent as a supporting communication channel.
- Role-based access control, privacy, security, and auditability.
- A validation strategy for future evaluation.

The paper explicitly treats the design as conceptual and reports no clinical or experimental results. The software in this repository is a prototype implementation and should not be interpreted as evidence of clinical effectiveness.

---

## Future Enhancements

Potential next steps include:

- Secure, random, expiring family-access links with OTP verification and immediate revocation.
- Fine-grained visibility controls for medical updates.
- Digital consent request lifecycle with clear audit history and staff oversight.
- Stronger audit logging and monitoring.
- Automated unit, integration, authorization, and security tests.
- Multilingual and accessibility improvements.
- Integration with hospital information systems and emergency-response services.
- Improved operational monitoring, backups, and production deployment hardening.

---

## Authors

**Ashish Sonagara**  
Department of Computer Engineering  
Silver Oak University

**Ms. K. Ramya**  
Assistant Professor  
Department of Computer Engineering  
Silver Oak University

---

## Acknowledgement

This project was developed as a software prototype based on the NavCare conceptual research work. The research paper provides the motivation, system design, and proposed validation direction for the project.

---

<div align="center">

**NavCare — Helping families find the right hospital information when it matters.**

</div>
