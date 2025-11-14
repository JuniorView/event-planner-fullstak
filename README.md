# 📅 EventPlaner – Dein smarter Event-Organizer

A minimal comprehensive full-stack web application designed for the effective organization and management of events, participants, and tags. It incorporates intelligent routing, a responsive user interface (UI), and practical weather integration.

---

## 🔧 Tech Stack

- **Frontend:** React + TypeScript + Axios + React Router + State
- **Backend:** Node.js + Express + Mongoose + TypeScript
- **DB:** MongoDB
- **Styles:** CSS Modules + Responsive Design + Media Queries
- **Tests:** Jest + Supertest
- **Containerization:** Docker + Docker Compose
- **Extras:** OpenWeatherMap API for Weather forecast

---

## 🚀 Features

### 🧩 Event Management
* **Create, Read, Update, Delete (CRUD)** events.
* Display in **List and Detail View**.
* **Tag & Participant Assignment**.
* Includes **Image, Date, Location** (with format validation).
* **Weather forecast** in the Event Detail View.

### 🏷️ Tag System
* Create **Tags with Names and Colors**.
* **Link Tags to Events** (Many-to-Many relationship).
* **Filtering** of events by tags.

### 👤 Participant Management
* Manage **Participants independently** of events.
* **Assignment to multiple events**.
* Display of **all events** associated with a specific person.

### 🔍 Filter & Search
* Search by **Event Name**.
* **Date Range Filter** (from/to).
* **Tag Filter**.
* **Empty Filter Feedback** (message displayed when no results are found).

### 🌤️ Weather Feature (Freestyle)
* Displays **weather forecast** for the event location in the Event Detail View.
* Integration with the **OpenWeatherMap API**.
* Automatic fetching based on **Location & Date**.

### 🛡️ Security & Validation
* **XSS/HTML Injection Prevention:** Input is safely handled on both the backend and frontend to prevent Cross-Site Scripting (XSS).
* **Custom Sanitizer:** Utilizes a custom `checkInput.ts` utility for input sanitization and cleanup.
* **Server-Side Validation:** Comprehensive validation of all inputs on the server (e.g., required fields, data types, email/date formats).
* **Clear Error Handling:** The backend returns specific HTTP status codes:
   * **`404 Not Found`** for erroneous/unknown IDs.
   * **`400 Bad Request`** for invalid field data.
   * **`500 Internal Server Error`** for unexpected server issues.
* **Visible Error Messages:** The frontend UI displays clear and descriptive error messages to the user.
---

## Quick Start

### Run with Docker Compose

**Prerequisites:** Docker + Docker Compose

1. Clone the repository
```bash
git clone https://code.fbi.h-da.de/junior.dongmonguemo/fwe-ws-25-26-1118973.git
cd fwe-ws-25-26-1118973

## Project start (Backend + Frontend + MongoDB)
```bash
docker-compose up --build
```
## Stop & clean

```bash
docker compose down             # stop
# CAUTION: remove DB volume (deletes data)
docker compose down -v
```
## 🧪 Tests
```bash
# Backend-Tests automatisch
cd backend/
npm run test
```
## API Key for Weather (optional)
* OpenWeatherMap-Account erstellen: https://openweathermap.org/api

* .env file in Backend:

* Event_weather_key=your_key_here

### create event example data

📍 **Location : Gellgasse 10, 64347 Griesheim**  
📅 **Date : 20. November 2025 — 18:30**

**Image-URL: https://tse2.mm.bing.net/th/id/OIP.L8ka7ypvDTCqsq1PQxPVSQHaDt?rs=1&pid=ImgDetMain&o=7&rm=3**
## License

MIT © Contributors

- Dongmo Nguemo Junior 

---