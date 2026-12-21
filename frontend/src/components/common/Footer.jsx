import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer id="contact" className="border-t border-hairline bg-surface/80 dark:bg-surface/60">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-1 space-y-4">
            <Logo />
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Real-time accident detection, alcohol interlock awareness, pulse monitoring, GPS
              tracking, and GSM-backed emergency response engineered on ESP32 hardware.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-300 mb-4">
              Platform
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <a href="/#product" className="hover:text-slate-900 dark:hover:text-white transition-colors">
                  Smart SI Helmet Pro
                </a>
              </li>
              <li>
                <a href="/#technology" className="hover:text-slate-900 dark:hover:text-white transition-colors">
                  Sensor Technology
                </a>
              </li>
              <li>
                <a href="/#architecture" className="hover:text-slate-900 dark:hover:text-white transition-colors">
                  Hardware Architecture
                </a>
              </li>
              <li>
                <Link to="/activate" className="hover:text-slate-900 dark:hover:text-white transition-colors">
                  Activate Helmet
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-300 mb-4">
              Rider Portal
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/login" className="hover:text-slate-900 dark:hover:text-white transition-colors">
                  Customer Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-slate-900 dark:hover:text-white transition-colors">
                  Create Account
                </Link>
              </li>
              <li>
                <Link to="/dashboard/monitoring" className="hover:text-slate-900 dark:hover:text-white transition-colors">
                  Live IoT Monitoring
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="hover:text-slate-900 dark:hover:text-white transition-colors">
                  Order Now (Demo)
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-300 mb-4">
              Contact
            </h4>
            <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-electric shrink-0" />
                <span>support@smartsihelmet.com</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-electric shrink-0" />
                <span>+91 20 6700 4100 (Demo)</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-electric shrink-0 mt-0.5" />
                <span>Pune, Maharashtra, India</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-hairline flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} SMART SI HELMET. All rights reserved.</p>
          {/* <p>
            Safety Notice: Demo checkout & simulated telemetry active when hardware/Twilio keys are
            unconfigured.
          </p> */}
        </div>
      </div>
    </footer>
  );
}
