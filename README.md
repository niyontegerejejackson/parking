# 🅿️ PSSMS — Parking Space Sales Management System

Full-stack MERN application for managing parking spaces, vehicles, and payments.

---

## Tech Stack

- **Backend**: Node.js, Express.js, MongoDB (Mongoose), bcryptjs
- **Frontend**: React 18, React Router v6, Axios, TailwindCSS 3
- **Database**: MongoDB (local)

---

## Project Structure

```
PSSMS/
├── backend-project/      # Express REST API
│   ├── routes/
│   │   ├── users.js          # Auth (register/login)
│   │   ├── cars.js           # Car CRUD
│   │   ├── parkingSlots.js   # Slot CRUD
│   │   ├── parkingRecords.js # Entry/exit records
│   │   └── payments.js       # Payments & daily report
│   ├── db.js
│   ├── server.js
│   └── .env
│
└── frontend-project/     # React SPA
    └── src/
        ├── pages/
        │   ├── Login.jsx
        │   ├── CarForm.jsx
        │   ├── ParkingSlotForm.jsx
        │   ├── ParkingRecordForm.jsx
        │   ├── BillReport.jsx
        │   └── DailyReport.jsx
        ├── components/
        │   ├── Navbar.jsx
        │   └── ProtectedRoute.jsx
        └── services/
            └── api.js
```

---

## Setup & Installation

### Prerequisites
- Node.js >= 16
- MongoDB running locally on port 27017

### 1. Backend

```bash
cd backend-project
npm install
# Edit .env if needed (default: mongodb://localhost:27017/PSSMS, PORT=5000)
npm run dev
```

Backend runs on: http://localhost:5000

### 2. Frontend

```bash
cd frontend-project
npm install
npm start
```

Frontend runs on: http://localhost:3000

---

## API Endpoints

| Method | Endpoint                         | Description           |
|--------|----------------------------------|-----------------------|
| POST   | /api/users/register              | Register new manager  |
| POST   | /api/users/login                 | Login                 |
| GET    | /api/cars                        | List all cars         |
| POST   | /api/cars                        | Register car          |
| PUT    | /api/cars/:id                    | Update car            |
| DELETE | /api/cars/:id                    | Delete car            |
| GET    | /api/slots                       | List slots            |
| POST   | /api/slots                       | Add slot              |
| PUT    | /api/slots/:id                   | Update slot           |
| DELETE | /api/slots/:id                   | Delete slot           |
| GET    | /api/records                     | List records          |
| POST   | /api/records                     | Record car entry      |
| PUT    | /api/records/:id                 | Record car exit       |
| PUT    | /api/records/:id/edit            | Edit parking record   |
| DELETE | /api/records/:id                 | Delete record         |
| GET    | /api/payments                    | List payments         |
| POST   | /api/payments                    | Record payment        |
| GET    | /api/payments/report/daily?date= | Daily revenue report  |

---

## Fee Calculation

- **Rate**: 500 RWF per hour
- **Minimum**: 500 RWF (1 hour minimum)
- Duration is rounded up to the nearest hour

---

## Features

- ✅ Secure login / registration (bcrypt password hashing)
- ✅ Full CRUD for Cars, Slots, Records, Payments
- ✅ Live slot availability tracking
- ✅ Auto duration calculation on car exit
- ✅ **Automatic payment calculation** (500 RWF/hour, minimum 1 hour)
- ✅ **Edit parking records** (entry/exit times with automatic recalculation)
- ✅ **Real-time payment display** in parking records
- ✅ Billing with fee computation
- ✅ Daily revenue report with date picker
- ✅ Responsive dark UI
