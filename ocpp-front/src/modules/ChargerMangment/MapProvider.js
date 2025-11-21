// src/components/ChargerMap.jsx
import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Optional map click handler
const MapClickHandler = ({ onClick }) => {
  useMapEvents({ click: onClick });
  return null;
};

// Same connector types used in ChargerManagement (keep values in sync)
const CONNECTOR_TYPES = [
  { value: 'AC_J1772_T1', label: 'AC – J1772 (Type 1)' },
  { value: 'AC_J1772_T2', label: 'AC – J1772 (Type 2)' },
  { value: 'AC_MENNEKES_T2', label: 'AC – Mennekes (Type 2)' },
  { value: 'AC_GBT', label: 'AC – GB/T' },
  { value: 'DC_CCS1', label: 'DC – CCS1' },
  { value: 'DC_CHADEMO', label: 'DC – CHAdeMO' },
  { value: 'DC_CCS2', label: 'DC – CCS2' },
  { value: 'DC_GBT', label: 'DC – GB/T' }
];

// Inline SVG icons for connector figures (simplified)
const ConnectorIcon = ({ type }) => {
  const baseProps = {
    width: 18,
    height: 18,
    viewBox: "0 0 24 24",
    className: "text-gray-700"
  };

  switch (type) {
    case "AC_J1772_T1":
      return (
        <svg {...baseProps} fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="12" cy="12" r="9" />
          <circle cx="9" cy="10" r="1.3" />
          <circle cx="15" cy="10" r="1.3" />
          <circle cx="9" cy="15" r="1.2" />
          <circle cx="15" cy="15" r="1.2" />
        </svg>
      );
    case "AC_J1772_T2":
      return (
        <svg {...baseProps} fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="12" cy="12" r="9" />
          <circle cx="8" cy="9" r="1.1" />
          <circle cx="12" cy="9" r="1.1" />
          <circle cx="16" cy="9" r="1.1" />
          <circle cx="9" cy="14" r="1.1" />
          <circle cx="15" cy="14" r="1.1" />
        </svg>
      );
    case "AC_MENNEKES_T2":
      return (
        <svg {...baseProps} fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="4.5" y="5" width="15" height="14" rx="4" />
          <circle cx="9" cy="10" r="1.1" />
          <circle cx="15" cy="10" r="1.1" />
          <circle cx="9" cy="14" r="1.1" />
          <circle cx="15" cy="14" r="1.1" />
          <circle cx="12" cy="12" r="1.1" />
        </svg>
      );
    case "AC_GBT":
      return (
        <svg {...baseProps} fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="5" y="6" width="14" height="12" rx="3" />
          <circle cx="9" cy="10" r="1.1" />
          <circle cx="15" cy="10" r="1.1" />
          <circle cx="9" cy="14" r="1.1" />
          <circle cx="15" cy="14" r="1.1" />
        </svg>
      );
    case "DC_CCS1":
      return (
        <svg {...baseProps} fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="12" cy="9" r="4.5" />
          <circle cx="10" cy="8.5" r="1.1" />
          <circle cx="14" cy="8.5" r="1.1" />
          <rect x="6" y="13.5" width="12" height="6" rx="2.5" />
        </svg>
      );
    case "DC_CHADEMO":
      return (
        <svg {...baseProps} fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="12" cy="9" r="4.5" />
          <circle cx="10" cy="8" r="1.1" />
          <circle cx="14" cy="8" r="1.1" />
          <circle cx="12" cy="11" r="1.1" />
          <rect x="7" y="14" width="10" height="5" rx="2.5" />
        </svg>
      );
    case "DC_CCS2":
      return (
        <svg {...baseProps} fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="6" y="4" width="12" height="9" rx="4" />
          <circle cx="9" cy="8" r="1.1" />
          <circle cx="13" cy="8" r="1.1" />
          <circle cx="11" cy="11" r="1.1" />
          <rect x="6" y="14" width="12" height="6" rx="2.5" />
        </svg>
      );
    case "DC_GBT":
      return (
        <svg {...baseProps} fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="12" cy="9" r="4.5" />
          <circle cx="10" cy="7.5" r="1.1" />
          <circle cx="14" cy="7.5" r="1.1" />
          <circle cx="10" cy="10.5" r="1.1" />
          <circle cx="14" cy="10.5" r="1.1" />
          <rect x="7" y="14" width="10" height="5" rx="2.5" />
        </svg>
      );
    default:
      return (
        <svg {...baseProps} fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="12" cy="12" r="8" />
        </svg>
      );
  }
};

const MapProvider = ({ 
  center = [36.8065, 10.1815], 
  zoom = 13, 
  marker, 
  onMapClick, 
  height = "40vh",
  chargers: externalChargers = null
}) => {
  const [chargers, setChargers] = useState([]);

  // Fetch chargers only if not provided externally
  useEffect(() => {
    if (externalChargers !== null) {
      setChargers(externalChargers);
      return;
    }

    const fetchChargers = async () => {
      try {
        const response = await fetch('http://localhost:8081/api/cps', {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        if (response.ok) {
          const data = await response.json();
          setChargers(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        console.error('Error fetching chargers:', error);
      }
    };
    fetchChargers();
  }, [externalChargers]);

  // Helper to generate custom colored marker
  const createCustomIcon = (status, enabled = true) => {
    let markerColor = "#22c55e"; // default to Available (green)
    
    // If disabled or Maintenance status, show gray
    if (enabled === false || status === "Maintenance") {
      markerColor = "#6b7280"; // gray
    } else if (status === "Available") {
      markerColor = "#22c55e"; // green
    } else if (status === "Charging") {
      markerColor = "#2563eb"; // blue
    } else if (status === "Finishing") {
      markerColor = "#f59e42"; // orange
    } else if (status === "Reserved") {
      markerColor = "#a855f7"; // purple
    }

    const html = `<span style="
      background-color: ${markerColor};
      width: 2.5rem;
      height: 2.5rem;
      display: block;
      left: -1.25rem;
      top: -1.25rem;
      position: relative;
      border-radius: 2.5rem 2.5rem 0;
      transform: rotate(45deg);
      border: 2px solid white;
      box-shadow: 0 0 6px rgba(0,0,0,0.3);
    "></span>`;

    return L.divIcon({
      className: "my-custom-pin",
      iconAnchor: [0, 24],
      popupAnchor: [0, -36],
      html
    });
  };

  // Calculate center from chargers if available
  const mapCenter = chargers.length > 0 && !marker
    ? [
        chargers.reduce((sum, c) => sum + (c.latitude || 0), 0) / chargers.length,
        chargers.reduce((sum, c) => sum + (c.longitude || 0), 0) / chargers.length
      ]
    : center;

  return (
    <div className="rounded-xl overflow-hidden shadow-lg border-2 border-gray-200 z-0">
      <MapContainer
        center={mapCenter}
        zoom={zoom}
        style={{ height, width: "100%" }}
        updateWhenZooming={false}
        updateWhenIdle={false}
        preferCanvas={true}
        className="z-0"
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          keepBuffer={30}
        />

        {marker && <Marker position={[marker.lat, marker.lng]} icon={createCustomIcon("Available")}>
          <Popup className="custom-popup">
            <div className="p-2">
              <div className="font-semibold text-blue-600 mb-1">New Charger Location</div>
              <div className="text-xs text-gray-500">Lat: {marker.lat.toFixed(4)}, Lng: {marker.lng.toFixed(4)}</div>
            </div>
          </Popup>
        </Marker>}

        {chargers
          .filter((charger) => {
            const hasValidCoordinates = 
              charger.latitude != null && 
              charger.longitude != null &&
              !isNaN(charger.latitude) &&
              !isNaN(charger.longitude);
            return hasValidCoordinates;
          })
          .map((charger) => {
            // Get connectors array
            const connectors = charger.connector
              ? charger.connector.split(',').map(c => c.trim()).filter(Boolean)
              : [];

            const isMultiConnectorCharging =
              connectors.length >= 2 && charger.status === "Charging";

            const displayStatus = charger.enabled === false
              ? "Maintenance"
              : isMultiConnectorCharging
                ? "Charging"
                : (charger.status || "Maintenance");

            return (
              <Marker
                key={charger.id}
                position={[charger.latitude, charger.longitude]}
                icon={createCustomIcon(displayStatus, charger.enabled)}
              >
                <Popup className="custom-popup">
                  <div className="p-3 min-w-[200px]">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-bold text-gray-900 text-base">{charger.name}</h3>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${
                        displayStatus === "Available"
                          ? "bg-green-100 text-green-800"
                          : displayStatus === "Charging"
                          ? "bg-blue-100 text-blue-800"
                          : displayStatus === "Finishing"
                          ? "bg-orange-100 text-orange-800"
                          : displayStatus === "Reserved"
                          ? "bg-red-100 text-red-800"
                          : "bg-gray-100 text-gray-800"
                      }`}>
                        {displayStatus}
                      </span>
                    </div>
                    <div className="space-y-1 text-sm">
                      <div className="text-gray-600">
                        <span className="font-medium">Address:</span> {charger.address || 'N/A'}
                      </div>
                      {connectors.length > 0 && (
                        <div className="text-gray-600 mt-2">
                          <span className="font-medium block mb-1">Connectors &amp; Power:</span>
                          <div className="flex flex-wrap gap-3">
                            {connectors.map((val, idx) => (
                              <span
                                key={`${val}-${idx}`}
                                className="flex flex-col items-center justify-center px-2 py-1 rounded bg-blue-50 border border-blue-100 min-w-[48px]"
                              >
                                <span className="mb-1 text-2xl">
                                  <ConnectorIcon type={val} />
                                </span>
                                <span className="text-xs font-bold text-blue-900">
                                  {/* Show wattage if available */}
                                  {(() => {
                                    let powerObj = {};
                                    try {
                                      powerObj = typeof charger.power === "string" ? JSON.parse(charger.power) : (charger.power || {});
                                    } catch {
                                      powerObj = {};
                                    }
                                    return powerObj[val] || "";
                                  })()}
                                </span>
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      <div className="pt-2 border-t border-gray-200 mt-2">
                        <div className="text-xs text-gray-500">
                          ID: #{charger.id}
                        </div>
                        {isMultiConnectorCharging && (
                          <div className="text-xs text-blue-700 mt-1">
                            <strong>Currently Charging (multi-connector)</strong>
                          </div>
                        )}
                        {charger.enabled === false && (
                          <div className="text-xs text-gray-500 mt-1">
                            Status: Disabled
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}

        {onMapClick && <MapClickHandler onClick={onMapClick} />}
      </MapContainer>
    </div>
  );
};

export default React.memo(MapProvider);
