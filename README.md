# MediSlot — Multi-Hospital Doctor Appointment Booking Engine

**MediSlot** is a full-stack MERN application built to solve two real-world healthcare scheduling challenges:
1. **Fragmented Doctor Discovery:** Patients often struggle to compare specialists, consultation fees, and clinic timings across multiple hospitals in one place.
2. **Double-Booking Race Conditions:** When multiple patients click the exact same 30-minute consultation slot simultaneously, naive check-then-insert logic allows double-bookings. MediSlot enforces **strict two-layer anti-double-booking protection** at both the application and MongoDB storage-engine levels.

---

## Features & User Workflows

1. **Multi-Hospital Specialist Discovery (`/`):**
   - Filter doctors by **Partner Hospital** (`Apollo Hospitals`, `KIMS Hospital`, `Care Hospitals`), **Medical Specialty** (`Cardiologist`, `Neurologist`, `Orthopaedic`, `Dermatologist`, `Paediatrician`, `General Physician`), or **Doctor Name** search.
   - Displays verified specialist cards with experience, hospital & location, timings, and consultation fee in `₹`.

2. **Live 30-Minute Slot Grid & Booking (`/book/:doctorId`):**
   - Date picker blocking past dates.
   - 30-minute consultation slots grouped cleanly into **Morning**, **Afternoon**, and **Evening** windows (`Available` in green, `Booked` disabled with strikethrough, `Past` muted).
   - Booking modal capturing **Patient Name**, **Mobile Number**, and optional **Reason for Visit**.
   - Clear error banners for validation failures (`400 Bad Request`) and simultaneous booking conflicts (`409 Conflict`, immediately refreshing the slot grid).

3. **SMS & WhatsApp Confirmation Alerts:**
   - Generates a formatted confirmation summary containing Booking ID, Patient Name, Doctor & Specialization, Hospital & Location, Date, Time Slot, and Consultation Fee.
   - Supports automatic background SMS & WhatsApp delivery via Twilio REST API when credentials are configured in `server/.env`, and provides instant **Send on WhatsApp** (`wa.me`) and **Open SMS App** (`sms:`) deep-link buttons on the confirmation screen.

4. **Patient Appointment Management (`/my-appointments`):**
   - Search all past and upcoming appointments by patient mobile number (sorted newest first).
   - Cancel any `confirmed` appointment (`PATCH /api/appointments/:id/cancel`), immediately releasing that 30-minute slot for other patients.

---

## Technologies Used

- **Frontend:** React 18, Vite, React Router DOM, Tailwind CSS (`Plus Jakarta Sans` + `Inter` clinical typography), Lucide Icons
- **Backend:** Node.js, Express.js, Mongoose ODM, CORS, `dotenv`
- **Database:** MongoDB Atlas (with partial compound unique indexing)
- **Notifications:** Twilio Messages REST API (optional) + WhatsApp/SMS URI deep links
- **Testing:** Node.js built-in test runner (`node:test`, `node:assert/strict`) + custom concurrency stress test (`Promise.all`)

---

## Application Architecture

### Project Structure

```text
MERN/
├── server/
│   ├── config/db.js                      # MongoDB Atlas / local connection
│   ├── models/
│   │   ├── Hospital.js                   # Hospital schema
│   │   ├── Doctor.js                     # Doctor schema (linked to Hospital)
│   │   └── Appointment.js                # Appointment schema + partial unique index
│   ├── middleware/
│   │   ├── validateAppointment.js        # Request & ObjectId/date validation (400)
│   │   └── errorHandler.js               # Maps MongoDB error 11000 -> 409 Conflict
│   ├── controllers/
│   │   ├── hospitalController.js
│   │   ├── doctorController.js
│   │   └── appointmentController.js      # Overlap check + booking + cancel + notifications
│   ├── services/
│   │   └── notificationService.js        # E.164 normalization, message builder, Twilio/WhatsApp
│   ├── routes/
│   │   ├── hospitalRoutes.js
│   │   ├── doctorRoutes.js
│   │   └── appointmentRoutes.js
│   ├── tests/
│   │   ├── validateAppointment.test.js
│   │   └── errorHandlerAndNotifications.test.js
│   ├── seed.js                           # Seeds 3 hospitals & 10 doctors
│   ├── test-concurrency.js               # Fires 5 simultaneous requests via Promise.all
│   ├── .env.example
│   └── server.js
└── client/
    ├── src/
    │   ├── api/api.js                    # Fetch wrapper using VITE_API_URL
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   ├── DoctorCard.jsx
    │   │   ├── SlotGrid.jsx              # Morning / Afternoon / Evening 30-min slots
    │   │   └── BookingModal.jsx
    │   ├── pages/
    │   │   ├── Home.jsx
    │   │   ├── BookAppointment.jsx
    │   │   └── MyAppointments.jsx
    │   └── App.jsx
    └── .env.example
```

### Two-Layer Anti-Double-Booking Protection

```text
5 Concurrent POST /api/appointments requests for the same doctor & slot
   │
   ├──► 1. validateAppointment.js ──► Rejects missing fields, bad ObjectIds, past slots (400)
   │
   ├──► 2. Application Overlap Query (appointmentController.js)
   │       Finds confirmed booking where startTime < newEndTime AND endTime > newStartTime
   │       └─► Occupied? Returns 409 Conflict immediately
   │
   └──► 3. MongoDB Partial Compound Unique Index (Appointment.js)
           { doctorId: 1, startTime: 1 } with partialFilterExpression: { status: 'confirmed' }
           ├─► 1st request wins insert ──► 201 Created
           └─► Simultaneous race losers hit code 11000 ──► errorHandler.js returns 409 Conflict
               (Cancelled appointments are excluded from the partial filter, allowing re-booking)
```

### REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check (`{ status: "ok", service: "MediSlot API" }`) |
| `GET` | `/api/hospitals` | List all partner hospitals |
| `GET` | `/api/doctors` | List doctors populated with hospital; supports `?hospitalId=`, `?specialization=`, `?search=` |
| `GET` | `/api/doctors/:id` | Get single doctor populated with hospital details |
| `GET` | `/api/appointments?doctorId=&date=YYYY-MM-DD` | List `confirmed` appointments for a doctor on a given date |
| `POST` | `/api/appointments` | Validate, check overlap, book slot (`201` / `409`), and prepare SMS/WhatsApp alerts |
| `GET` | `/api/appointments/patient/:phone` | Fetch patient bookings (populated with doctor & hospital), newest first |
| `PATCH` | `/api/appointments/:id/cancel` | Cancel appointment (`status: 'cancelled'`) and release slot |

---

## Setup & Installation

### Prerequisites
- **Node.js** v18+ (tested on Node v22.19.0) and **npm**
- **MongoDB Atlas** cluster (or local MongoDB instance). If using MongoDB Atlas, whitelist your IP (or `0.0.0.0/0` for development) under **Network Access -> IP Access List**.

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/mv1223/MediSlot-Appointment-Engine.git
cd MediSlot-Appointment-Engine

# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

### 2. Configure Environment Variables

Create `server/.env` from `server/.env.example`:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<url_encoded_password>@<cluster>.mongodb.net/medislot?retryWrites=true&w=majority

# Optional: Twilio credentials for automatic background SMS & WhatsApp delivery
DEFAULT_COUNTRY_CODE=+91
APP_TIMEZONE=Asia/Kolkata
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_SMS_FROM=
TWILIO_WHATSAPP_FROM=whatsapp:+14155238886
```

*(Optional)* Create `client/.env` from `client/.env.example` if your API runs on a custom URL (defaults to `http://localhost:5000/api`).

### 3. Seed Sample Hospitals & Doctors

```bash
cd server
npm run seed
```

This seeds **3 hospitals** and **10 doctors**:
- **Apollo Hospitals** (Health City): Cardiologist, Neurologist, Orthopaedic, General Physician
- **KIMS Hospital** (Seethammadhara): Cardiologist, Dermatologist, Paediatrician
- **Care Hospitals** (Ramnagar): Orthopaedic, Dermatologist, General Physician

---

## Running the Application

Run the backend and frontend in two separate terminals:

**Terminal 1 — Backend API (`http://localhost:5000`):**
```bash
cd server
npm run dev
```

**Terminal 2 — Frontend UI (`http://localhost:5173`):**
```bash
cd client
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## Testing, Debugging & Known Limitations

### 1. Automated Unit Tests
```bash
cd server
npm test
```
Verified `14/14` unit tests passing in `server/tests/`:
- `validateAppointment.test.js` (`10` tests): missing fields, invalid `doctorId`/`hospitalId` ObjectIds, invalid ISO `startTime`/`endTime` strings, whitespace-only `patientName`/`patientPhone`, past `startTime`, `endTime <= startTime`, and normalized valid payload.
- `errorHandlerAndNotifications.test.js` (`4` tests): MongoDB duplicate key (`11000` -> `409 Conflict`), `CastError` (`400 Bad Request`), `+91` phone normalization, and appointment confirmation message formatting.

### 2. Concurrency Stress Test (`Promise.all`)
With the backend running on port `5000`, run:
```bash
cd server
npm run test:concurrency
```
Fires **5 simultaneous `POST /api/appointments` requests** for the exact same doctor and 30-minute slot:
- **Observed Result:** `[201, 409, 409, 409, 409]` — exactly `1` request succeeds (`201 Created`) and `4` concurrent requests are rejected (`409 Conflict`, caught by both the application overlap query and MongoDB's partial unique index `11000`), followed by automatic cleanup cancellation.

### 3. Frontend Production Build Verification
```bash
cd client
npm run build
```

### 4. Key Bugs Diagnosed & Fixed During Development
- **Cancelled slots blocking re-booking:** Replaced a standard unique index with a **partial compound unique index** (`partialFilterExpression: { status: 'confirmed' }`) so cancelled appointments remain in history without blocking future bookings.
- **MongoDB Atlas SRV connection failures:** Special characters (such as `@`) in passwords broke `mongodb+srv://` parsing and dynamic ISP IP changes triggered Atlas whitelist errors; fixed via URL encoding (`%40`) and Atlas Network Access configuration.
- **`node --test` picking up standalone integration script:** Updated `npm test` to `node --test tests/*.test.js` so `test-concurrency.js` runs intentionally via `npm run test:concurrency` while unit tests run standalone.

### 5. Known Limitations
- **No user authentication / JWT:** Patient lookup in *My Appointments* uses mobile number lookup rather than OTP/JWT login.
- **SMS & WhatsApp background dispatch requires Twilio keys:** Without `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and sender numbers in `server/.env`, the server logs message previews and the UI provides one-click `wa.me` / `sms:` links instead of automatic background delivery.
- **Fixed slot duration per doctor:** Each doctor uses a fixed `slotDurationMins` (30 minutes) across `startHour`–`endHour` without custom lunch breaks or multi-slot reservations.
- **Single-region clinic timezone assumption:** Slot generation uses the browser's local calendar date paired with `tzOffset` and `APP_TIMEZONE` (default `Asia/Kolkata`).

---

## Screenshots / Demonstration

### 1. Multi-Hospital Doctor Directory & Filtering
![Home - Find Doctors](docs/Screenshot%202026-12-19%20221552.png)

### 2. Live 30-Minute Morning / Afternoon / Evening Slot Grid
![Book Appointment - 30-Minute Slot Grid](docs/Screenshot%202026-12-19%20221726.png)

### 3. Booking Confirmation with SMS & WhatsApp Alerts
![Booking Confirmation and WhatsApp/SMS Alerts](docs/Screenshot%202026-12-19%20221815.png)

### 4. Patient Portal — My Appointments & Cancellation
![My Appointments](docs/Screenshot%202026-12-19%20221858.png)

---

## AI Development Experience (Code0 VS Code Extension)

The **CodeZero (`frigga.code0`)** VS Code extension (connected via OpenRouter) was used during development and verification across the following **3 tasks**:

1. **Task 1 — Concurrency & Partial Compound Unique Index Verification**
   - **What I asked Code0:** Reviewed `server/models/Appointment.js`, `server/controllers/appointmentController.js`, and `server/middleware/errorHandler.js` to explain how the overlap query and partial compound unique index block double-bookings, confirm whether doctor names affect uniqueness, and verify re-booking behavior after cancellation.
   - **How Code0 helped:** Clarified that uniqueness is keyed on `doctorId` (ObjectId) + `startTime` rather than doctor name, and explained how `partialFilterExpression: { status: 'confirmed' }` isolates concurrent active slots while automatically excluding `cancelled` documents so cancelled slots can be re-booked.
   - **What I independently verified:** Ran `npm run test:concurrency` against the running backend and confirmed `[201, 409, 409, 409, 409]`, plus booked and cancelled slots directly in the browser UI.
   - **Final outcome:** Validated both anti-double-booking layers and confirmed cancelled slots return to `Available` immediately.

2. **Task 2 — Expanding Middleware Validation Unit Tests (`validateAppointment.test.js`)**
   - **What I asked Code0:** Reviewed `server/tests/validateAppointment.test.js` and added unit tests covering invalid ISO date strings (`startTime`, `endTime`) and whitespace-only `patientName` / `patientPhone` inputs.
   - **How Code0 helped:** Added 4 new `node:test` cases; during test execution, Code0 spotted that whitespace-only strings pass the initial truthiness check and fail the explicit `.trim()` validation (`"must be a non-empty string"`), and updated the regex assertions to match the middleware's exact messages.
   - **What I independently verified:** Read `server/middleware/validateAppointment.js` line-by-line and re-ran `npm test` in `server/`, verifying all `14/14` unit tests pass.
   - **Final outcome:** Increased `validateAppointment` edge-case coverage from 6 to 10 passing unit tests (`14` total server tests).

3. **Task 3 — Adding Two-Step Cancel Confirmation in `MyAppointments.jsx`**
   - **What I asked Code0:** Updated `client/src/pages/MyAppointments.jsx` to require an inline confirmation step (`Confirm Cancel` / `Keep`) before calling `cancelAppointment` so patients cannot cancel a booked slot on a single accidental click.
   - **How Code0 helped:** Replaced the immediate cancel action with `Confirm Cancel` and `Keep` buttons styled in the clinical rose/emerald theme.
   - **What I independently verified:** Inspected the diff in `MyAppointments.jsx` and noticed the initial edit rendered `Confirm Cancel` and `Keep` permanently without a state toggle (`confirmingId`). Added `confirmingId` state so `Cancel Appointment` reveals `Confirm Cancel` / `Keep`, verified `"Keep"` dismisses without an API call, and verified `npm run build` in `client/` passes cleanly.
   - **Final outcome:** Safe, deliberate two-step cancellation flow with zero accidental single-click cancellations.
