# SMART SI HELMET
## Real-Time Accident Detection and Emergency Response System

**SMART SI HELMET** is a full-stack IoT-based rider safety platform designed to monitor helmet and rider conditions, detect potential accidents, and facilitate emergency notifications to registered contacts.

The system integrates embedded hardware, sensor monitoring, backend services, and a real-time web application to provide a unified rider safety solution.

It combines helmet management, serial-number-based activation, QR verification, live sensor telemetry, accident detection, emergency contact management, and fleet administration.

The platform currently supports a fully functional demonstration environment and is architected for future ESP32 hardware integration.

---

## 1. Project Overview

The primary objective of SMART SI HELMET is to improve rider safety through continuous monitoring and automated emergency response workflows.

The system collects data from multiple sensors integrated into the helmet. Sensor readings are transmitted to the backend, processed, stored, and displayed on the rider dashboard in real time.

When a potential accident is detected, the platform initiates a configurable false-alarm cancellation countdown. If the rider does not cancel the alert, the system proceeds with the configured emergency notification workflow.

The application also provides helmet purchasing, device activation, ownership management, and administrative monitoring.

### Key Objectives

- Monitor rider health and helmet conditions using integrated sensors.
- Detect potential accidents using motion and impact-related readings.
- Provide real-time sensor telemetry through a web dashboard.
- Reduce false emergency notifications through a cancellation countdown.
- Notify registered emergency contacts when an accident event is confirmed.
- Provide unique identification and activation for every helmet.
- Enable administrators to monitor registered helmets and device activity.

---

## 2. Features

### 2.1 Helmet Management and Activation

- Helmet product listing and demonstration checkout.
- Unique serial number generation for every helmet.
- QR-code-based activation.
- Single-owner helmet registration.
- Device provisioning and authentication.
- Helmet activation and connectivity tracking.

### 2.2 Real-Time Sensor Monitoring

The platform supports monitoring of the following parameters:

- Pulse rate.
- Blood oxygen saturation (SpO₂).
- Alcohol sensor readings.
- Helmet-wearing detection.
- FSR pressure readings.
- Accelerometer data.
- Gyroscope data.
- GPS coordinates.
- Battery level and voltage.
- Hardware module health.

### 2.3 Accident Detection

- Monitoring of abnormal acceleration and gyroscope readings.
- Potential accident event reporting.
- Impact force and helmet tilt recording.
- Accident severity classification.
- Configurable false-alarm cancellation countdown.
- Real-time accident event notifications.

### 2.4 Emergency Contact Management

- Add and manage emergency contacts.
- Configure emergency notification preferences.
- Simulated notifications in demonstration mode.
- Twilio integration for SMS and voice notifications.
- Accident event and notification history.

### 2.5 Rider Dashboard

- Helmet connectivity status.
- Real-time sensor readings.
- Battery and hardware health information.
- GPS location visualization.
- Accident event history.
- Emergency contact management.

### 2.6 Admin Dashboard

- Customer management.
- Helmet registration and activation monitoring.
- Device online/offline tracking.
- Fleet-wide telemetry monitoring.
- Accident event analytics.
- Separation of demonstration and actual hardware data.

---

## 3. System Architecture

The application follows a modular client-server architecture.

The frontend communicates with the backend through REST APIs for standard operations and Socket.IO for real-time updates.

The backend manages authentication, device communication, business logic, data storage, accident events, and notification services.

### System Workflow

1. The customer selects and purchases a helmet through the web application.
2. The system generates a unique helmet serial number and device credentials.
3. The customer activates the helmet using its serial number or QR code.
4. The ESP32 controller collects readings from connected sensors.
5. Sensor telemetry is transmitted to authenticated backend endpoints.
6. The backend validates and processes the incoming readings.
7. Valid sensor information is stored and broadcast to connected clients.
8. When a potential accident is detected, an emergency countdown is initiated.
9. If the rider does not cancel the alert, the emergency notification workflow is triggered.
10. Administrators can monitor helmet activity and accident events through the admin dashboard.

---

## 4. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Vite |
| Styling | Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens (JWT) |
| Real-Time Communication | Socket.IO |
| API Communication | Axios, REST APIs |
| Hardware Controller | ESP32 |
| Motion Sensor | MPU6050 |
| Pulse and SpO₂ Sensor | MAX30102 |
| Alcohol Sensor | MQ-3 |
| Pressure Sensor | FSR |
| Location Tracking | GPS |
| Notifications | Twilio |
| Maps | Leaflet, OpenStreetMap |
| Development Tools | Git, GitHub, Postman |

---

## 5. Project Structure

```text
smart-si-helmet/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── Database and environment configuration
│   │   ├── models/
│   │   │   └── Mongoose database schemas
│   │   ├── middleware/
│   │   │   └── Authentication, authorization and validation
│   │   ├── controllers/
│   │   │   └── Request handling and business logic
│   │   ├── routes/
│   │   │   └── REST API route definitions
│   │   ├── services/
│   │   │   └── Device communication, telemetry and notifications
│   │   ├── scripts/
│   │   │   └── Database seed scripts
│   │   ├── utils/
│   │   │   └── Utility functions and logger
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── public/
│   │   └── images/
│   ├── src/
│   │   ├── api/
│   │   ├── context/
│   │   ├── components/
│   │   └── pages/
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## 6. Getting Started

Follow the steps below to clone and run SMART SI HELMET on your local machine.

### Prerequisites

Before starting, make sure the following tools are installed:

- Node.js (LTS version recommended).
- npm (included with Node.js).
- Git.
- MongoDB Atlas account (optional when using Demo Mode).

Verify the installations:

```bash
node -v
npm -v
git --version
```

### Step 1: Clone the Repository

Open your terminal or command prompt and execute:

```bash
git clone <YOUR_REPOSITORY_URL>
```

Navigate to the project directory:

```bash
cd smart-si-helmet
```

Replace `<YOUR_REPOSITORY_URL>` with your actual GitHub repository URL.

### Step 2: Configure the Backend

Navigate to the backend directory:

```bash
cd backend
```

Install the required dependencies:

```bash
npm install
```

Create a `.env` file inside the backend directory.

You can copy the example configuration:

```bash
copy .env.example .env
```

For macOS/Linux:

```bash
cp .env.example .env
```

Open the `.env` file and configure the environment variables.

### Step 3: Configure Environment Variables

The following configuration is suitable for running the application in Demo Mode.

```env
PORT=5000

MONGODB_URI=

JWT_SECRET=your_secure_random_secret
JWT_EXPIRES_IN=7d

FRONTEND_URL=http://localhost:5173

DEMO_MODE=true

DEVICE_API_SECRET=your_device_secret

TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_PHONE_NUMBER=

THINGSPEAK_API_KEY=
THINGSPEAK_CHANNEL_ID=

MAPS_API_KEY=

HEARTBEAT_OFFLINE_SECONDS=90

ALLOW_EMERGENCY_SERVICES_DISPATCH=false
```

**Important:** Keep `DEMO_MODE=true` and leave `MONGODB_URI` empty to use the in-memory demonstration store.

Do not commit your `.env` file or expose credentials in your GitHub repository.

### Step 4: Start the Backend Server

From the backend directory, execute:

```bash
npm run dev
```

The backend server will start at:

```text
http://localhost:5000
```

To verify that the backend is running, open:

```text
http://localhost:5000/api/health
```

The health endpoint provides backend status and the active database mode.

### Step 5: Configure the Frontend

Open a second terminal window.

Navigate to the frontend directory from the project root:

```bash
cd frontend
```

Install the frontend dependencies:

```bash
npm install
```

### Step 6: Start the Frontend Application

Execute:

```bash
npm run dev
```

The frontend development server will start at:

```text
http://localhost:5173
```

Open this URL in your browser to access SMART SI HELMET.

### Step 7: Access the Application

Once both servers are running, you can explore the application using the demonstration accounts.

| Role | Email | Password |
|---|---|---|
| Rider | aditya@smartsihelmet.com | Rider@12345 |
| Admin | admin@smartsihelmet.com | Admin@12345 |

### Preconfigured Demo Helmets

| Serial Number | Owner | Activation Status | Connectivity |
|---|---|---|---|
| SIH-2026-000001 | Aditya | Activated | Online |
| SIH-2026-000002 | Priya | Pending | Offline |

The first helmet is configured with an active demonstration telemetry stream.

---

## 7. MongoDB Atlas Configuration

The application can optionally use MongoDB Atlas for persistent data storage.

To configure MongoDB:

1. Visit https://www.mongodb.com/atlas.
2. Create a MongoDB Atlas account.
3. Create a free database cluster.
4. Configure database access credentials.
5. Add your IP address under Network Access.
6. Navigate to Database → Connect.
7. Select the Node.js driver connection option.
8. Copy the connection string.
9. Paste it into `backend/.env`.

Example:

```env
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/smart-si-helmet?retryWrites=true&w=majority
```

Restart the backend server after updating the configuration.

The application will connect through Mongoose and use MongoDB for persistent storage. When the database is empty, the configured seed process initializes the demonstration records.

Verify the connection using:

```text
http://localhost:5000/api/health
```

Expected database status:

```json
{
  "database": {
    "mode": "mongodb",
    "connected": true
  }
}
```

---

## 8. ESP32 Hardware Integration

The platform is designed to support communication with an ESP32-based smart helmet controller.

The backend provides dedicated API endpoints for device authentication, heartbeat monitoring, sensor telemetry, and accident event reporting.

### Device API Endpoints

| HTTP Method | Endpoint | Description |
|---|---|---|
| POST | `/api/device/heartbeat` | Reports device connectivity and hardware health. |
| POST | `/api/device/sensor-data` | Transmits sensor readings to the backend. |
| POST | `/api/device/accident` | Reports a detected accident event. |

### Device Authentication

Hardware endpoints are protected using either:

- `x-device-token`: Individual helmet provisioning token.
- `x-device-secret`: Shared device authentication secret configured in the environment.

### Sensor Telemetry Example

```json
{
  "serialNumber": "SIH-2026-000001",
  "pulse": 78,
  "spo2": 98,
  "alcoholReading": 135,
  "helmetWorn": true,
  "fsrPressure": 810,
  "acceleration": {
    "x": 0.12,
    "y": -0.05,
    "z": 9.81
  },
  "gyroscope": {
    "x": 0.8,
    "y": -0.4,
    "z": 0.2
  },
  "latitude": 18.5204,
  "longitude": 73.8567,
  "gpsFix": true,
  "batteryLevel": 84,
  "batteryVoltage": 4.06,
  "espNowLinked": true
}
```

Hardware telemetry is stored separately from demonstration data using the following identifiers:

- `source: "esp32"`
- `isDemoData: false`

This allows the platform to distinguish actual device readings from simulated sensor values.

---

## 9. Real-Time Communication

SMART SI HELMET uses Socket.IO to provide real-time communication between the backend and frontend.

The real-time communication layer supports:

- Live sensor telemetry updates.
- Helmet connectivity status changes.
- Accident event notifications.
- Emergency countdown updates.
- Rider dashboard synchronization.
- Administrative fleet monitoring.

REST APIs handle standard application requests, while Socket.IO enables the frontend to receive updates without repeatedly requesting the latest information.

---

## 10. Security and Safety Considerations

The platform incorporates multiple security and transparency mechanisms.

**Authentication and Authorization**
- JWT-based user authentication.
- Role-based access control for riders and administrators.
- Protected application endpoints.

**Device Security**
- Authenticated ESP32 communication.
- Individual device provisioning credentials.
- Request validation and serial-number verification.

**Data Integrity**
- Separate identification of demonstration and hardware telemetry.
- Database validation through Mongoose schemas.
- Device heartbeat monitoring.

**Emergency Safety**
- Configurable false-alarm cancellation countdown.
- Emergency notifications through configured notification services.
- Public emergency-service dialing disabled by default.

**Privacy**
- QR codes contain only public activation information and helmet serial identifiers.
- Sensitive credentials are stored in environment variables.

---

## 11. Demo Mode vs Hardware Mode

| Functionality | Demo Mode | Hardware Mode |
|---|---|---|
| Sensor Telemetry | Simulated | ESP32 sensor readings |
| Database | In-memory store when MongoDB URI is empty | MongoDB |
| Helmet Activation | Supported | Supported |
| Real-Time Updates | Supported | Supported |
| Accident Events | Demonstration events | Device-reported events |
| Notifications | Simulated | Twilio integration when configured |
| Checkout | Demonstration only | Payment integration required |
| Emergency Dispatch | Disabled | Disabled by default |

---

## 12. Future Enhancements

- Dedicated Android and iOS applications.
- Machine-learning-based accident detection.
- Advanced sensor fusion for improved accident detection accuracy.
- Historical GPS route tracking.
- Fleet management for delivery and logistics companies.
- Cloud-based telemetry analytics.
- ESP32 firmware OTA updates.
- Integration with verified emergency response providers.
- Advanced battery management and hardware diagnostics.

---

## 13. Disclaimer

SMART SI HELMET is an engineering and demonstration project.

Demo Mode uses simulated sensor readings and notifications. Actual hardware communication requires compatible ESP32 firmware and properly configured sensors.

The demonstration checkout does not collect real payments. Twilio notifications require valid credentials and configuration.

Automated public emergency-service dialing is disabled by default.

The system is not a certified medical device or a replacement for approved protective equipment or emergency services.

---

## 14. Project Information

**Project Name:** SMART SI HELMET

**Project Category:** Internet of Things, Full-Stack Development and Rider Safety

**Architecture:** Client-Server Architecture with Real-Time Communication

**Primary Technologies:** React.js, Node.js, Express.js, MongoDB, Socket.IO and ESP32.

**Objective:** To develop an intelligent rider safety ecosystem integrating smart helmet hardware, real-time monitoring, accident detection and emergency response into a unified platform.

---

**SMART SI HELMET — Protect. Detect. Respond.**