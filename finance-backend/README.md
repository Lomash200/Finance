# Finance Data Processing and Access Control Backend

A backend system for a finance dashboard with role-based access control, built with **Java 17**, **Spring Boot 3**, **Spring Security + JWT**, and **PostgreSQL**.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Language | Java 17 |
| Framework | Spring Boot 3.2.3 |
| Security | Spring Security + JWT (jjwt 0.12.3) |
| Database | PostgreSQL |
| ORM | Spring Data JPA / Hibernate |
| Validation | Jakarta Bean Validation |
| API Docs | Springdoc OpenAPI (Swagger UI) |
| Build | Maven |

---

## Prerequisites

- Java 17+
- Maven 3.6+
- PostgreSQL 13+

---

## Setup Instructions

### 1. Create PostgreSQL database

```sql
CREATE DATABASE finance_db;
```

### 2. Configure database credentials

Edit `src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/finance_db
spring.datasource.username=YOUR_POSTGRES_USERNAME
spring.datasource.password=YOUR_POSTGRES_PASSWORD
```

### 3. Build and run

```bash
mvn clean install
mvn spring-boot:run
```

The server starts at **http://localhost:8080**

### 4. Swagger UI

Open in browser: **http://localhost:8080/swagger-ui.html**

---

## Default Users (auto-created on first startup)

| Role | Email | Password |
|---|---|---|
| ADMIN | admin@zorvyn.com | admin123 |
| ANALYST | analyst@zorvyn.com | analyst123 |
| VIEWER | viewer@zorvyn.com | viewer123 |

---

## Role Permissions

| Endpoint | VIEWER | ANALYST | ADMIN |
|---|:---:|:---:|:---:|
| POST /api/auth/register | ✅ | ✅ | ✅ |
| POST /api/auth/login | ✅ | ✅ | ✅ |
| GET /api/transactions | ✅ | ✅ | ✅ |
| GET /api/transactions/{id} | ✅ | ✅ | ✅ |
| POST /api/transactions | ❌ | ❌ | ✅ |
| PUT /api/transactions/{id} | ❌ | ❌ | ✅ |
| DELETE /api/transactions/{id} | ❌ | ❌ | ✅ |
| GET /api/dashboard/summary | ✅ | ✅ | ✅ |
| GET /api/dashboard/category-totals | ✅ | ✅ | ✅ |
| GET /api/dashboard/trends | ❌ | ✅ | ✅ |
| GET /api/dashboard/insights | ❌ | ✅ | ✅ |
| GET /api/users | ❌ | ❌ | ✅ |
| PUT /api/users/{id}/role | ❌ | ❌ | ✅ |
| PUT /api/users/{id}/status | ❌ | ❌ | ✅ |
| DELETE /api/users/{id} | ❌ | ❌ | ✅ |

---

## API Reference

### Authentication

#### Register
```
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secret123"
}
```

#### Login
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@zorvyn.com",
  "password": "admin123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiJ9...",
    "type": "Bearer",
    "userId": 1,
    "name": "System Admin",
    "email": "admin@zorvyn.com",
    "role": "ADMIN"
  }
}
```

Use the token in subsequent requests:
```
Authorization: Bearer <token>
```

---

### Transactions

#### Create Transaction (ADMIN)
```
POST /api/transactions
Authorization: Bearer <admin_token>

{
  "amount": 5000.00,
  "type": "INCOME",
  "category": "Salary",
  "date": "2025-03-01",
  "description": "Monthly salary"
}
```

#### List Transactions with Filters
```
GET /api/transactions?type=INCOME&category=Salary&from=2025-01-01&to=2025-12-31&page=0&size=10
Authorization: Bearer <token>
```

#### Update Transaction (ADMIN)
```
PUT /api/transactions/1
Authorization: Bearer <admin_token>

{
  "amount": 5500.00,
  "type": "INCOME",
  "category": "Salary",
  "date": "2025-03-01",
  "description": "Updated salary"
}
```

#### Delete Transaction (ADMIN — soft delete)
```
DELETE /api/transactions/1
Authorization: Bearer <admin_token>
```

---

### Dashboard

```
GET /api/dashboard/summary          → All roles
GET /api/dashboard/category-totals  → All roles
GET /api/dashboard/trends           → ANALYST + ADMIN
GET /api/dashboard/insights         → ANALYST + ADMIN
```

---

### User Management (ADMIN only)

```
GET    /api/users
GET    /api/users/{id}
PUT    /api/users/{id}/role     Body: {"role": "ANALYST"}
PUT    /api/users/{id}/status   Body: {"active": false}
DELETE /api/users/{id}
```

---

## Project Structure

```
src/main/java/com/zorvyn/finance/
├── config/
│   ├── SecurityConfig.java       → Spring Security + JWT filter chain
│   ├── SwaggerConfig.java        → OpenAPI / Swagger configuration
│   └── DataInitializer.java      → Seeds default admin/analyst/viewer users
├── controller/
│   ├── AuthController.java
│   ├── UserController.java
│   ├── TransactionController.java
│   └── DashboardController.java
├── service/
│   ├── AuthService.java
│   ├── UserService.java
│   ├── FinanceService.java
│   └── DashboardService.java
├── repository/
│   ├── UserRepository.java
│   └── TransactionRepository.java  → Custom JPQL queries for filters and aggregation
├── model/
│   ├── entity/
│   │   ├── User.java
│   │   └── Transaction.java
│   └── dto/
│       ├── request/
│       │   ├── RegisterRequest.java
│       │   ├── LoginRequest.java
│       │   ├── TransactionRequest.java
│       │   ├── UpdateRoleRequest.java
│       │   └── UpdateStatusRequest.java
│       └── response/
│           ├── ApiResponse.java
│           ├── AuthResponse.java
│           ├── UserResponse.java
│           ├── TransactionResponse.java
│           └── DashboardSummaryResponse.java
├── security/
│   ├── JwtUtil.java
│   ├── JwtAuthenticationFilter.java
│   └── UserDetailsServiceImpl.java
├── exception/
│   ├── GlobalExceptionHandler.java
│   ├── ResourceNotFoundException.java
│   └── DuplicateResourceException.java
└── enums/
    ├── Role.java
    └── TransactionType.java
```

---

## Design Decisions and Assumptions

1. **Self-registration defaults to VIEWER role.** Only an ADMIN can elevate a user to ANALYST or ADMIN via `PUT /api/users/{id}/role`.

2. **Soft delete on transactions.** Deleted transactions are flagged `deleted=true` and excluded from all queries. This preserves audit history.

3. **JWT is stateless.** No session management. Each request is authenticated independently via the Authorization header.

4. **Pagination on transactions.** Default page size is 10. Clients can control using `?page=0&size=20`.

5. **JPQL queries** are used in the repository for filtering and aggregation rather than raw SQL, keeping things portable across databases.

6. **`@PreAuthorize` annotations** on controller methods provide fine-grained method-level security in addition to the URL-level rules in `SecurityConfig`.

7. **All error responses follow a uniform shape:**
   ```json
   { "success": false, "message": "...", "timestamp": "..." }
   ```

8. **Assumptions on roles:**
   - VIEWER: read-only access to transactions and basic dashboard.
   - ANALYST: all VIEWER permissions + trends and insights endpoints.
   - ADMIN: full access including user management and transaction CRUD.

---

## Sample Test Flow

1. Login as admin → copy token
2. `POST /api/transactions` → create a few income/expense records
3. `GET /api/transactions?type=INCOME` → filter by type
4. `GET /api/dashboard/summary` → see totals
5. Login as analyst → `GET /api/dashboard/insights` → advanced analytics
6. Login as viewer → try `POST /api/transactions` → should get 403
7. Open Swagger at `/swagger-ui.html` for interactive testing
