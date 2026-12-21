import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  Bike,
  Check,
  ChevronDown,
  Cloud,
  Gauge,
  Hand,
  HeartPulse,
  MapPin,
  PhoneCall,
  ChevronRight,
  ShieldAlert,
  Wind,
} from "lucide-react";
import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";
import HardwareArchitecture from "../components/landing/HardwareArchitecture";
import api from "../api/client";

const FEATURES = [
  {
    icon: Hand,
    code: "FSR / TOUCH",
    title: "Helmet Wear Detection",
    description:
      "Integrated force-sensitive resistor pads confirm the helmet is properly secured before signaling ride readiness to the motorcycle unit.",
  },
  {
    icon: Wind,
    code: "MQ-3 SENSOR",
    title: "Alcohol Detection",
    description:
      "Samples breath alcohol vapor prior to ignition and triggers an immediate safety warning when readings exceed your configured threshold.",
  },
  {
    icon: Gauge,
    code: "MPU6050 IMU",
    title: "Accident Detection",
    description:
      "6-axis accelerometer and gyroscope continuously evaluate abnormal impact forces and tilt angles to identify potential crash events.",
  },
  {
    icon: HeartPulse,
    code: "MAX30102",
    title: "Pulse Monitoring",
    description:
      "Optical biometric sensing tracks rider heart rate (BPM) and SpO2 trends, giving family and responders valuable post-impact context.",
  },
  {
    icon: MapPin,
    code: "NEO-6M GPS",
    title: "GPS Location Tracking",
    description:
      "Captures precise latitude and longitude coordinates for live map tracking and embeds an OpenStreetMap link in emergency SMS alerts.",
  },
  {
    icon: PhoneCall,
    code: "SIM800L GSM",
    title: "Emergency Calling & SMS",
    description:
      "Sends SMS alerts and automated voice notifications to registered family contacts even when smartphone data coverage drops.",
  },
  {
    icon: Cloud,
    code: "WI-FI / THINGSPEAK",
    title: "IoT Monitoring",
    description:
      "Streams telemetry over Wi-Fi to the Node.js cloud dashboard with Socket.IO live updates and optional ThingSpeak channel logging.",
  },
  {
    icon: Bike,
    code: "ESP-NOW RF",
    title: "Bike Communication",
    description:
      "Low-latency peer-to-peer wireless link between helmet and motorcycle unit supports wear and alcohol ignition interlock checks.",
  },
];

const WORKFLOW = [
  {
    step: "01",
    title: "Prevent",
    desc: "FSR wear check and MQ-3 alcohol interlock verify rider readiness via ESP-NOW before ignition.",
  },
  {
    step: "02",
    title: "Detect",
    desc: "MPU6050 continuously evaluates sudden impact G-force and tilt changes alongside MAX30102 pulse readings.",
  },
  {
    step: "03",
    title: "Respond",
    desc: "False-alarm countdown starts; if uncancelled, emergency alerts with Neo-6M GPS coordinates are triggered.",
  },
  {
    step: "04",
    title: "Connect",
    desc: "Cloud dashboard, SIM800L GSM, and Twilio webhooks keep family contacts updated with real-time status.",
  },
];

const BENEFITS = [
  "Single-owner serial number & QR activation prevents unauthorized device hijacking.",
  "False-alarm cancellation countdown minimizes accidental emergency dispatches.",
  "Dedicated ESP-NOW bike communication works offline without cellular data.",
  "Modular REST API + Socket.IO backend built ready for real ESP32 firmware integration.",
  "Separate DEMO DATA isolation ensures simulated readings never mix with real hardware logs.",
  "Configurable SMS/voice notification workflow with strict safety defaults.",
];

const FADE_LEFT =
  "[-webkit-mask-image:linear-gradient(to_right,transparent_0%,black_40%)] [mask-image:linear-gradient(to_right,transparent_0%,black_40%)]";
const FADE_BOTTOM =
  "[-webkit-mask-image:linear-gradient(to_bottom,black_72%,transparent_100%)] [mask-image:linear-gradient(to_bottom,black_72%,transparent_100%)]";

const FAQS = [
  {
    q: "Are the live sensor readings currently from physical hardware?",
    a: "Out of the box, the platform runs in DEMO MODE with clearly labeled simulated telemetry so you can test every feature immediately. Once your ESP32 firmware is flashed, point it to /api/device/sensor-data with your device token to switch to live hardware telemetry.",
  },
  {
    q: "Is the checkout process charging a real card?",
    a: "No. Checkout uses an explicit DEMO CHECKOUT confirmation flow so you can experience order creation, unique helmet serial number generation (SIH-YYYY-XXXXXX), and device activation without any real payment.",
  },
  {
    q: "Does the platform automatically dispatch public ambulances?",
    a: "No. For safety and compliance, public emergency/ambulance dispatch is strictly disabled by default. The platform alerts your registered family emergency contacts and provides direct click-to-call telephone links.",
  },
  {
    q: "How is each helmet protected from duplicate registration?",
    a: "Every purchase generates a unique database-enforced serial number linked to the purchasing customer account. Activation validates both serial ownership and registered email/mobile, preventing multi-owner activation.",
  },
  {
    q: "What private information is stored inside the helmet QR code?",
    a: "None. The QR code contains only the safe activation URL and public serial identifier—never customer emails, mobile numbers, addresses, or tokens.",
  },
];

export default function LandingPage() {
  const [product, setProduct] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    api
      .get("/products")
      .then(({ data }) => {
        if (data.products?.length) setProduct(data.products[0]);
      })
      .catch(() => {});
  }, []);

  const displayPrice = product
    ? `₹${Number(product.price).toLocaleString("en-IN")}`
    : "₹14,999";
  const specs = product?.specifications || [
    { label: "Core Controller", value: "ESP32 Dual-Core 240 MHz" },
    { label: "Crash Detection", value: "MPU6050 6-Axis IMU" },
    { label: "Wear Detection", value: "FSR / Touch Sensor" },
    { label: "Alcohol Sensor", value: "MQ-3 Gas Sensor" },
    { label: "Pulse Oximetry", value: "MAX30102 Optical Sensor" },
    { label: "GPS Receiver", value: "u-blox Neo-6M GNSS" },
    { label: "GSM Module", value: "SIM800L SMS & Voice" },
    { label: "Bike Link", value: "ESP-NOW Wireless RF" },
  ];

  return (
    <div className="min-h-screen bg-obsidian text-slate-900 dark:text-slate-100">
      <Navbar />

      {/* HERO SECTION */}
      <section className="relative isolate overflow-hidden border-b border-hairline">
        {/* ---------- Background ---------- */}
        <div className="absolute inset-0 -z-10">
          {/* Clean base: soft cool-white gradient in light, solid obsidian in dark */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#ffffff] via-[#f4f7fb] to-[#e3e9f2] dark:from-obsidian dark:via-obsidian dark:to-obsidian" />

          {/* Electric glow behind the helmet */}
          <div className="absolute -right-24 top-1/2 h-[34rem] w-[34rem] -translate-y-1/2 rounded-full bg-electric/20 blur-3xl dark:bg-electric/15" />

          {/* Helmet image (full strength on desktop, subtle behind text on mobile) */}
          <div
            className={`absolute inset-y-0 right-0 w-full lg:w-[68%] ${FADE_BOTTOM}`}
          >
            <img
              src="/images/helmet-hero.jpg"
              alt="SMART SI HELMET studio view"
              className={`h-full w-full object-cover object-right contrast-[1.05] opacity-30 sm:opacity-50 lg:opacity-100 dark:opacity-25 dark:sm:opacity-40 dark:lg:opacity-85 ${FADE_LEFT}`}
            />
          </div>
        </div>

        {/* ---------- Content ---------- */}
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-24 sm:py-32 lg:py-40">
          <div className="max-w-xl space-y-7">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-slate-900 dark:text-white leading-[1.06]">
              Your Safety.
              <br />
              <span className="bg-gradient-to-r from-electric to-sky-400 bg-clip-text text-transparent">
                Connected.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-700 dark:text-slate-300 leading-relaxed max-w-lg">
              Intelligent motorcycle helmet engineering with real-time accident
              detection, biometric pulse monitoring, GPS positioning, and
              instant family emergency alerts.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/checkout"
                className="btn-primary !px-6 !py-3 shadow-lg shadow-electric/25 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-electric/30"
              >
                Buy Smart Helmet
              </Link>
              <a
                href="#technology"
                className="btn-secondary !px-6 !py-3 backdrop-blur transition-all hover:-translate-y-0.5"
              >
                Explore Technology
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-4 text-xs text-slate-600 dark:text-slate-400">
              {" "}
              <span className="inline-flex items-center gap-1.5">
                {" "}
                <ShieldAlert className="h-3.5 w-3.5 text-electric" /> Accident
                Detection{" "}
              </span>{" "}
              <span className="inline-flex items-center gap-1.5">
                {" "}
                <MapPin className="h-3.5 w-3.5 text-electric" /> GPS
                Tracking{" "}
              </span>{" "}
              <span className="inline-flex items-center gap-1.5">
                {" "}
                <PhoneCall className="h-3.5 w-3.5 text-electric" /> Emergency
                Alerts{" "}
              </span>{" "}
            </div>
          </div>
        </div>
      </section>

      {/* PRODUCT SECTION */}
      {/* <section
        id="product"
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-24"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="card overflow-hidden bg-[#0D1017]">
            <img
              src="/images/helmet-detail.jpg"
              alt="SMART SI HELMET Pro side profile"
              className="w-full h-[380px] sm:h-[440px] object-cover"
            />
          </div>

          <div className="space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-electric mb-2">
                Flagship Hardware
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-white">
                {product?.name || "SMART SI HELMET Pro"}
              </h2>
              <p className="text-slate-600 dark:text-slate-400 mt-3 leading-relaxed">
                {product?.description ||
                  "Carbon-composite full-face safety helmet housing a dual-core ESP32 telemetry unit, 6-axis crash detection, breath alcohol interlock, biometric pulse sensing, Neo-6M GPS, and SIM800L GSM emergency fallback."}
              </p>
            </div>

            <div className="flex flex-wrap items-baseline gap-4 border-y border-hairline py-5">
              <span className="text-3xl font-semibold text-slate-900 dark:text-white tabular-nums">
                {displayPrice}
              </span>
              <span className="rounded border border-amber-500/35 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-amber-700 dark:text-amber-300">
                Demo Price
              </span>
              <span className="ml-auto inline-flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
                {product
                  ? `${product.stock} Units Available`
                  : "In Stock (Demo)"}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              {[
                "Unique serial ID & QR card",
                "ESP-NOW bike module ready",
                "3200mAh USB-C rechargeable",
                "Lifetime dashboard access",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-2 text-slate-700 dark:text-slate-300"
                >
                  <Check className="h-4 w-4 text-electric shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/checkout" className="btn-primary !px-6 !py-3">
                Buy Now
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/activate" className="btn-secondary !px-6 !py-3">
                Activate Existing Helmet
              </Link>
            </div>
          </div>
        </div>
      </section> */}

      {/* FEATURES SECTION */}
      <section
        id="technology"
        className="border-t border-hairline bg-surface/50 dark:bg-surface/30 py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-14">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-electric mb-2">
              Integrated Sensor Suite
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-white">
              Eight subsystems engineered for rider safety.
            </h2>
            <p className="text-slate-600 dark:text-slate-400 mt-3 leading-relaxed">
              Every module in the SMART SI HELMET architecture works cohesively
              around the ESP32 controller to prevent unsafe starts, detect
              impacts, and accelerate family response.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURES.map(({ icon: Icon, code, title, description }) => (
              <div key={title} className="card-hover p-6 flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-electric/10 border border-electric/20">
                    <Icon className="h-5 w-5 text-electric" />
                  </div>
                  <span className="text-[10px] font-mono tracking-wider text-slate-500">
                    {code}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">
                  {title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed flex-1">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      {/* <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-24">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-electric mb-2">
            Response Lifecycle
          </p>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white">
            Prevent → Detect → Respond → Connect
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {WORKFLOW.map((item, idx) => (
            <div key={item.title} className="card p-6 relative">
              <div className="text-xs font-mono text-electric mb-3">{item.step}</div>
              <h3 className="text-lg font-semibold text-white mb-2">{item.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
              {idx < WORKFLOW.length - 1 && (
                <ArrowRight className="hidden lg:block h-4 w-4 text-slate-600 absolute -right-2.5 top-1/2 -translate-y-1/2 z-10 bg-obsidian" />
              )}
            </div>
          ))}
        </div>
      </section> */}

      {/* HARDWARE ARCHITECTURE */}
      <section
        id="architecture"
        className="border-t border-hairline bg-surface/50 dark:bg-surface/30 py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-electric mb-2">
              System Architecture
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-white">
              End-to-end hardware to cloud pipeline.
            </h2>
            <p className="text-slate-600 dark:text-slate-400 mt-3 leading-relaxed">
              Designed so physical ESP32 hardware streams directly into the
              Node.js API, MongoDB Atlas database, and Socket.IO dashboard
              without re-architecting the platform.
            </p>
          </div>
          <HardwareArchitecture />
        </div>
      </section>

      {/* TECHNICAL SPECS & BENEFITS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-electric mb-2">
              Specifications
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white mb-6">
              Technical Specifications
            </h2>
            <div className="card divide-y divide-hairline overflow-hidden">
              {specs.map((spec) => (
                <div
                  key={spec.label}
                  className="flex items-center justify-between gap-4 px-5 py-3.5 text-sm"
                >
                  <span className="text-slate-600 dark:text-slate-400">
                    {spec.label}
                  </span>
                  <span className="text-slate-900 dark:text-white font-medium text-right">
                    {spec.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-electric mb-2">
              Platform Advantages
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white mb-6">
              Built for safety, ownership & scale.
            </h2>
            <div className="space-y-3">
              {BENEFITS.map((b) => (
                <div key={b} className="card p-4 flex items-start gap-3">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-electric/10 border border-electric/25 mt-0.5">
                    <ChevronRight className="h-3.5 w-3.5 text-amber-500" />
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {b}
                  </p>
                </div>
              ))}
            </div>

            <div className="card p-5 mt-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Activity className="h-5 w-5 text-electric" />
                <div>
                  <div className="text-sm font-medium text-slate-900 dark:text-white">
                    Explore the live dashboard
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400">
                    Sign in with the demo rider account to inspect live IoT
                    telemetry.
                  </div>
                </div>
              </div>
              <Link
                to="/login"
                className="btn-secondary !py-2 !px-4 text-xs shrink-0"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section
        id="faq"
        className="border-t border-hairline bg-surface/50 dark:bg-surface/30 py-24"
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-electric mb-2">
              Questions
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
              Frequently Asked Questions
            </h2>
          </div>
          <div className="space-y-3">
            {FAQS.map((faq, idx) => (
              <div key={faq.q} className="card overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <span className="text-sm font-medium text-slate-900 dark:text-white">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-slate-500 dark:text-slate-400 shrink-0 transition-transform ${
                      openFaq === idx ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openFaq === idx && (
                  <div className="px-5 pb-4 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed border-t border-hairline/60 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
