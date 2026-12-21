# SMART SI HELMET — Real-Time Accident Detection & Emergency Calling

**Tagline:** Protect. Detect. Respond.

A full-stack commercial-grade IoT safety platform combining helmet e-commerce (demo checkout), single-owner serial & QR activation, real-time sensor telemetry, accident detection with false-alarm countdown, emergency contact management, and fleet admin analytics.

---

## Project Structure

```
smart-si-helmet/
├── .gitignore
├── README.md
├── backend/
│   ├── .env                # Local environment config (secrets left empty)
│   ├── .env.example        # Template for environment variables
│   ├── package.json
│   └── src/
│       ├── app.js          # Express middleware, routes & health check
│       ├── server.js       # HTTP + Socket.IO server & background jobs
│       ├── config/         # Environment loader & MongoDB/Mongoose connector
│       ├── models/         # Mongoose schemas (8 collections with indexes)
│       ├── middleware/     # JWT auth, role guard, ESP32 device auth, validation
│       ├── controllers/    # Route business logic
│       ├── routes/         # REST API route definitions
│       ├── services/       # Data access, demo stream, Twilio/simulated alerts, Socket.IO
│       ├── scripts/        # Standalone seed script
│       └── utils/          # ID/serial generators & logger
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── public/images/      # Studio helmet product imagery
    └── src/
        ├── api/            # Axios client with JWT interceptor
        ├── context/        # Auth & Socket.IO real-time contexts
        ├── components/     # Navbar, Footer, StatusBadge, HelmetMap, AlertModal, Architecture
        └── pages/          # Landing, Checkout, Activation, Auth, Rider Dashboard, Admin Console
```

---

## Quick Start

### 1. Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend (in a second terminal)
cd frontend
npm install
```

### 2. Run in Demo Mode (Zero External Setup Required)

The platform runs out of the box when `DEMO_MODE=true` and `MONGODB_URI` is empty (using an explicitly-labeled in-memory demo store while keeping all Mongoose models active as soon as you supply a MongoDB URI).

```bash
# Terminal 1: Start Backend (http://localhost:5000)
cd backend
npm run dev

# Terminal 2: Start Frontend (http://localhost:5173)
cd frontend
npm run dev
```

---

## Environment Configuration (`backend/.env`)

Open `backend/.env` and fill in your credentials manually. **Never commit `.env` to Git.**

| Variable | Description |
| :--- | :--- |
| `PORT` | Backend server port (default `5000`) |
| `MONGODB_URI` | Paste your **MongoDB Atlas** connection string (e.g., `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/smart-si-helmet?retryWrites=true&w=majority`). When empty & `DEMO_MODE=true`, the server uses an in-memory demo store. |
| `JWT_SECRET` | Strong random string used to sign JWT tokens. If empty, a temporary runtime secret is generated on startup. |
| `JWT_EXPIRES_IN` | Token lifetime (default `7d`). |
| `TWILIO_ACCOUNT_SID` | Twilio Account SID for real SMS & voice calls. |
| `TWILIO_AUTH_TOKEN` | Twilio Auth Token. |
| `TWILIO_PHONE_NUMBER` | Twilio sender number in E.164 format (e.g., `+14155550100`). |
| `FRONTEND_URL` | Frontend origin used for CORS & QR activation links (`http://localhost:5173`). |
| `DEVICE_API_SECRET` | Shared fallback secret for testing ESP32 device endpoints. |
| `THINGSPEAK_API_KEY` | Optional ThingSpeak write API key. |
| `THINGSPEAK_CHANNEL_ID` | Optional ThingSpeak channel ID. |
| `MAPS_API_KEY` | Optional future mapping provider key (Leaflet + OpenStreetMap works without any key). |
| `DEMO_MODE` | `true` enables simulated sensor telemetry & demo notifications. Set `false` for production live hardware mode. |
| `HEARTBEAT_OFFLINE_SECONDS` | Duration without heartbeat before marking a live device offline (default `90`). |
| `ALLOW_EMERGENCY_SERVICES_DISPATCH` | Kept `false` by default for safety. Never enables unverified public ambulance dialing. |

### Where to Paste Your MongoDB Atlas Connection String
1. Create a free cluster in [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Add your IP under **Network Access** and create a database user under **Database Access**.
3. Copy the Node.js driver connection string and paste it into `backend/.env`:
   ```env
   MONGODB_URI=mongodb+srv://yourUser:yourPassword@cluster0.xxxxx.mongodb.net/smart-si-helmet?retryWrites=true&w=majority
   ```
4. Restart the backend. It automatically connects via Mongoose and seeds the flagship product + admin user if empty.
5. Check `GET http://localhost:5000/api/health` to confirm `"database": { "mode": "mongodb", "connected": true }`.

---

## Demo Login Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Customer (Rider)** | `aditya@smartsihelmet.com` | `Rider@12345` |
| **Admin** | `admin@smartsihelmet.com` | `Admin@12345` |

Pre-seeded demo helmet for Aditya: **`SIH-2026-000001`** (Activated, Online, DEMO DATA stream active).
Pre-seeded pending helmet for Priya: **`SIH-2026-000002`** (Pending activation, Offline).

---

## ESP32 Future Hardware Integration

All hardware endpoints are protected by `x-device-token` (per-helmet provisioning token shown once on order confirmation) or `x-device-secret` (`DEVICE_API_SECRET` in `.env`). Real hardware telemetry is stored strictly with `source: "esp32"` and `isDemoData: false`.

### 1. Heartbeat (`POST /api/device/heartbeat`)
```json
{
  "serialNumber": "SIH-2026-000001",
  "batteryLevel": 84,
  "batteryVoltage": 4.06,
  "isCharging": false,
  "firmwareVersion": "v1.4.2-esp32",
  "uptimeSeconds": 3600,
  "moduleHealth": {
    "esp32": "healthy",
    "fsr": "healthy",
    "mq3": "healthy",
    "mpu6050": "healthy",
    "max30102": "healthy",
    "gps": "healthy",
    "gsm": "healthy",
    "espNow": "healthy"
  }
}
```

### 2. Sensor Telemetry (`POST /api/device/sensor-data`)
```json
{
  "serialNumber": "SIH-2026-000001",
  "pulse": 78,
  "spo2": 98,
  "alcoholReading": 135,
  "helmetWorn": true,
  "fsrPressure": 810,
  "acceleration": { "x": 0.12, "y": -0.05, "z": 9.81 },
  "gyroscope": { "x": 0.8, "y": -0.4, "z": 0.2 },
  "latitude": 18.5204,
  "longitude": 73.8567,
  "gpsFix": true,
  "batteryLevel": 84,
  "batteryVoltage": 4.06,
  "espNowLinked": true
}
```

### 3. Accident Event (`POST /api/device/accident`)
```json
{
  "serialNumber": "SIH-2026-000001",
  "latitude": 18.5204,
  "longitude": 73.8567,
  "impactForceG": 5.8,
  "gyroTiltDeg": 74,
  "pulseAtEvent": 118,
  "severity": "critical"
}
```

---

## Safety & Transparency Guarantees

- **Demo Checkout:** Explicitly labeled; never pretends real funds were collected.
- **Demo Telemetry:** Always marked `DEMO DATA` and stored separately (`isDemoData: true`) from authentic ESP32 records (`isDemoData: false`).
- **Emergency Calls:** Automated public ambulance/emergency dialing is disabled by default. Family contact notifications are simulated in demo mode and sent via Twilio only when configured with `DEMO_MODE=false`.
- **QR Code Privacy:** Activation QR codes encode only the public activation URL and serial ID—never private customer data.
- **False-Alarm Reduction:** Includes a configurable cancellation countdown window before dispatching alerts.
