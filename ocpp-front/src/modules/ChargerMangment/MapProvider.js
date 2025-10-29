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

const MapProvider = ({ 
  center = [36.8065, 10.1815], 
  zoom = 13, 
  marker, 
  onMapClick, 
  height = "40vh" 
}) => {
  const [chargers, setChargers] = useState([]);

  // Fetch chargers once
  useEffect(() => {
    const fetchChargers = async () => {
      try {
        const response = await fetch('http://localhost:8081/api/chargers', {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        const data = await response.json();
        setChargers(data);
      } catch (error) {
        console.error('Error fetching chargers:', error);
      }
    };
    fetchChargers();
  }, []);

  // Helper to generate custom colored marker
  const createCustomIcon = (status) => {
    let markerColor = "#6b7280"; // default gray
    if (status === "Available") markerColor = "#22c55e";
    else if (status === "Charging") markerColor = "#2563eb";
    else if (status === "Finishing") markerColor = "#f59e42";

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

  return (
    <div className=" rounded-lg overflow-hidden shadow-sm mx-2 my-2 z-0">
      <MapContainer
        center={center}
        zoom={zoom}
        style={{ height, width: "90%", margin: "0.5rem auto" }}
        updateWhenZooming={false}
        updateWhenIdle={false}
        preferCanvas={true}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          keepBuffer={30}
        />

        {marker && <Marker position={[marker.lat, marker.lng]} icon={createCustomIcon("Available")}>
          <Popup>New Charger Location</Popup>
        </Marker>}

        {chargers.map((charger) => (
          <Marker
            key={charger.id}
            position={[charger.latitude, charger.longitude]}
            icon={createCustomIcon(charger.status)}
          >
            <Popup>
              <div>
                <strong>{charger.name}</strong>
                <br />
                <span className="text-gray-700">{charger.address}</span>
                <br />
                <span className="font-semibold mr-2">Status:</span>
                <span className={`inline-block px-3 py-1 rounded text-white text-sm font-bold ${
                  charger.status === "Available"
                    ? "bg-green-600"
                    : charger.status === "Charging"
                    ? "bg-blue-600"
                    : charger.status === "Finishing"
                    ? "bg-orange-500"
                    : "bg-gray-400"
                }`}>
                  {charger.status}
                </span>
              </div>
            </Popup>
          </Marker>
        ))}

        {onMapClick && <MapClickHandler onClick={onMapClick} />}
      </MapContainer>
    </div>
  );
};

export default React.memo(MapProvider);
