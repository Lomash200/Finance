# 🚀 Zorvyn Finance – Full Stack Finance Dashboard

A modern **full-stack finance management application** with **role-based access control (RBAC)** built using **Spring Boot (Java)** and **React.js**.

---

# 🧩 Overview

Zorvyn Finance allows users to:

* Track income & expenses 💰
* Analyze financial data 📊
* Manage users & roles 🔐
* View insights & trends 📈

The system supports three user roles:

| Role    | Description         |
| ------- | ------------------- |
| VIEWER  | Read-only access    |
| ANALYST | Access to analytics |
| ADMIN   | Full system control |

---

# ⚙️ Tech Stack

## 🔹 Backend

* Java 17
* Spring Boot
* Spring Security + JWT
* PostgreSQL
* Hibernate / JPA
* Maven

## 🔹 Frontend

* React.js
* Context API
* React Router
* Axios
* Recharts

---

# 🔐 Authentication & Authorization

* JWT-based authentication
* Stateless session management
* Role-based access control (RBAC)
* Secure API endpoints

---

# 👥 Role-Based Access

| Feature                               | VIEWER | ANALYST | ADMIN |
| ------------------------------------- | :----: | :-----: | :---: |
| View Transactions                     |    ✅   |    ✅    |   ✅   |
| Create / Update / Delete Transactions |    ❌   |    ❌    |   ✅   |
| Dashboard Summary                     |    ✅   |    ✅    |   ✅   |
| Analytics (Trends, Insights)          |    ❌   |    ✅    |   ✅   |
| User Management                       |    ❌   |    ❌    |   ✅   |

---

# 💰 Transactions Module

* Add income/expense (Admin only)
* Filter by type, category, date
* Pagination support
* Soft delete (data preserved)

---

# 📊 Dashboard Features

* Total Income & Expenses
* Net Balance
* Savings Rate
* Category Breakdown
* Recent Transactions

---

# 📈 Analytics (Analyst & Admin)

* Monthly income vs expense trends
* Category-wise distribution
* Savings analysis
* Financial insights

---

# 👨‍💼 User Management (Admin Only)

* View all users
* Update roles
* Activate / deactivate users
* Delete users

---

# 🎨 Frontend Highlights

* Role-based UI rendering
* Protected routes using guard system
* Clean and responsive UI
* Toast notifications for feedback

---

# 🔗 API Integration

* Centralized Axios setup
* Automatic JWT token attachment
* Global error handling
* Auto logout on 401

---

# 🏗️ Project Structure

## Backend

```
controller/
service/
repository/
model/
security/
config/
```

## Frontend

```
pages/
components/
context/
services/
layout/
```

---

# 🚀 Getting Started

## 🔧 Prerequisites

Make sure you have:

* Java 17+
* Maven
* Node.js (v16+)
* PostgreSQL

---

# ⚙️ Backend Setup

## 1. Clone Repository

```
git clone <your-repo-link>
cd backend
```

---

## 2. Create Database

```
CREATE DATABASE finance_db;
```

---

## 3. Configure Database

Edit file:

```
src/main/resources/application.properties
```

Update:

```
spring.datasource.url=jdbc:postgresql://localhost:5432/finance_db
spring.datasource.username=YOUR_USERNAME
spring.datasource.password=YOUR_PASSWORD
```

---

## 4. Run Backend

```
mvn clean install
mvn spring-boot:run
```

Backend runs on:

```
http://localhost:8080
```

---

## 5. Swagger API Docs

```
http://localhost:8080/swagger-ui.html
```

---

# 🎨 Frontend Setup

## 1. Navigate to frontend

```
cd frontend
```

---

## 2. Install dependencies

```
npm install
```

---

## 3. Start frontend

```
npm start
```

Frontend runs on:

```
http://localhost:3000
```

---

# 🔐 Default Credentials

| Role    | Email                                           | Password   |
| ------- | ----------------------------------------------- | ---------- |
| ADMIN   | [admin@zorvyn.com](mailto:admin@zorvyn.com)     | admin123   |
| ANALYST | [analyst@zorvyn.com](mailto:analyst@zorvyn.com) | analyst123 |
| VIEWER  | [viewer@zorvyn.com](mailto:viewer@zorvyn.com)   | viewer123  |

---

# 🧪 How to Test

1. Login as Admin
2. Create transactions
3. Check dashboard & analytics
4. Manage users
5. Login as Analyst → analytics only
6. Login as Viewer → read-only

---

# ⚠️ Notes

* Backend must run before frontend
* JWT handled automatically
* Unauthorized requests redirect to login

---

# 🎯 Key Highlights

* 🔐 Secure JWT Authentication
* 🧠 Role-Based Access Control
* ⚡ REST API Integration
* 📊 Data Visualization
* 🧩 Full Stack Architecture
* 🎨 Clean UI

---

# 🚀 Future Enhancements

* User-specific data
* Admin analytics dashboard
* Export reports
* Notifications
* Real-time updates

---

# 🏁 Conclusion

Zorvyn Finance is a **production-ready full-stack application** demonstrating:

* Clean architecture
* Secure authentication
* Scalable design
* Real-world financial use cases
