import React from 'react';
import {
  Cpu,
  Radio,
  MapPin,
  HeartPulse,
  Gauge,
  Hand,
  Wind,
  PhoneCall,
  Cloud,
  Bike,
  ArrowRight,
  ArrowDown,
} from 'lucide-react';

export default function HardwareArchitecture() {
  const sensors = [
    { icon: Hand, name: 'FSR / Touch', role: 'Helmet Wear Detection' },
    { icon: Wind, name: 'MQ-3', role: 'Breath Alcohol Sensor' },
    { icon: Gauge, name: 'MPU6050', role: '6-Axis Crash IMU' },
    { icon: HeartPulse, name: 'MAX30102', role: 'Pulse & SpO2 Optical' },
    { icon: MapPin, name: 'Neo-6M', role: 'GPS Positioning' },
  ];

  const outputs = [
    {
      icon: PhoneCall,
      title: 'Emergency Response',
      detail: 'SMS & automated voice call to family contacts via SIM800L / Twilio',
      accent: 'text-red-600 dark:text-red-400 border-red-500/25 bg-red-500/[0.06] dark:bg-red-500/5',
    },
    {
      icon: Cloud,
      title: 'Cloud Dashboard',
      detail: 'Node.js API, MongoDB Atlas, Socket.IO & ThingSpeak telemetry',
      accent: 'text-blue-600 dark:text-electric-glow border-electric/25 bg-electric/[0.06] dark:bg-electric/5',
    },
    {
      icon: Bike,
      title: 'Motorcycle Bike Unit',
      detail: 'ESP-NOW peer-to-peer ignition interlock & wear verification',
      accent: 'text-emerald-600 dark:text-emerald-400 border-emerald-500/25 bg-emerald-500/[0.06] dark:bg-emerald-500/5',
    },
  ];

  return (
    <div className="card p-6 sm:p-8 lg:p-10">
      <div className="grid grid-cols-1 lg:grid-cols-11 gap-6 items-center">
        {/* Column 1: Helmet Sensors */}
        <div className="lg:col-span-3 space-y-2.5">
          <div className="text-[11px] font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-3">
            1. Helmet Sensor Array
          </div>
          {sensors.map(({ icon: Icon, name, role }) => (
            <div
              key={name}
              className="flex items-center gap-3 rounded-lg border border-hairline bg-obsidian px-3.5 py-2.5"
            >
              <Icon className="h-4 w-4 text-electric shrink-0" />
              <div>
                <div className="text-xs font-semibold text-slate-900 dark:text-white">{name}</div>
                <div className="text-[11px] text-slate-600 dark:text-slate-400">{role}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Arrow */}
        <div className="flex justify-center lg:col-span-1 text-slate-400 dark:text-slate-600">
          <ArrowRight className="hidden lg:block h-6 w-6 text-electric/60" />
          <ArrowDown className="lg:hidden h-5 w-5 text-electric/60" />
        </div>

        {/* Column 2: ESP32 Processing Unit */}
        <div className="lg:col-span-2">
          <div className="text-[11px] font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-3 lg:text-center">
            2. Processing
          </div>
          <div className="rounded-xl border border-electric/40 bg-electric/[0.06] p-5 text-center space-y-2.5">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-electric/15 border border-electric/30">
              <Cpu className="h-6 w-6 text-electric" />
            </div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white">ESP32 MCU</div>
            <div className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              Dual-core 240 MHz sensor fusion, crash threshold evaluation & countdown logic
            </div>
          </div>
          <div className="mt-3 flex items-center justify-center gap-1.5 rounded-lg border border-hairline bg-obsidian px-3 py-2 text-[11px] text-slate-700 dark:text-slate-300">
            <Radio className="h-3.5 w-3.5 text-electric" />
            Wi-Fi · SIM800L · ESP-NOW
          </div>
        </div>

        {/* Arrow */}
        <div className="flex justify-center lg:col-span-1 text-slate-400 dark:text-slate-600">
          <ArrowRight className="hidden lg:block h-6 w-6 text-electric/60" />
          <ArrowDown className="lg:hidden h-5 w-5 text-electric/60" />
        </div>

        {/* Column 3: Outputs */}
        <div className="lg:col-span-4 space-y-3">
          <div className="text-[11px] font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-3">
            3. Response & Ecosystem
          </div>
          {outputs.map(({ icon: Icon, title, detail, accent }) => (
            <div
              key={title}
              className={`rounded-xl border p-4 flex items-start gap-3 ${accent}`}
            >
              <Icon className="h-5 w-5 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-semibold text-slate-900 dark:text-white">{title}</div>
                <div className="text-[11px] text-slate-600 dark:text-slate-300/80 mt-1 leading-relaxed">{detail}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
