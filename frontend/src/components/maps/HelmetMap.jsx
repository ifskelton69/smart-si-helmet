import React, { useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useTheme } from '../../context/ThemeContext';

function Recenter({ lat, lng }) {
  const map = useMap();
  useEffect(() => {
    if (typeof lat === 'number' && typeof lng === 'number') {
      map.setView([lat, lng], map.getZoom(), { animate: true });
    }
  }, [lat, lng, map]);
  return null;
}

export default function HelmetMap({
  latitude = 18.5204,
  longitude = 73.8567,
  label = 'Helmet Location',
  isEmergency = false,
  height = '320px',
}) {
  const { isDark } = useTheme();
  const validLat = typeof latitude === 'number' ? latitude : 18.5204;
  const validLng = typeof longitude === 'number' ? longitude : 73.8567;
  const accent = isEmergency ? '#EF4444' : '#3B82F6';
  const tileUrl = isDark
    ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
    : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';

  return (
    <div
      className="w-full overflow-hidden rounded-xl border border-hairline"
      style={{ height }}
    >
      <MapContainer
        center={[validLat, validLng]}
        zoom={15}
        scrollWheelZoom={false}
        style={{ width: '100%', height: '100%' }}
      >
        <TileLayer
          key={tileUrl}
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url={tileUrl}
        />
        <Recenter lat={validLat} lng={validLng} />
        <CircleMarker
          center={[validLat, validLng]}
          radius={18}
          pathOptions={{ color: accent, fillColor: accent, fillOpacity: 0.18, weight: 1 }}
        />
        <CircleMarker
          center={[validLat, validLng]}
          radius={7}
          pathOptions={{ color: '#FFFFFF', fillColor: accent, fillOpacity: 1, weight: 2 }}
        >
          <Popup>
            <div className="text-xs">
              <div className="font-semibold text-slate-900 dark:text-white">{label}</div>
              <div className="font-mono text-slate-600 dark:text-slate-300 mt-1">
                {validLat.toFixed(6)}, {validLng.toFixed(6)}
              </div>
            </div>
          </Popup>
        </CircleMarker>
      </MapContainer>
    </div>
  );
}
