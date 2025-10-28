import React, { useMemo } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";

const MapClickHandler = ({ onClick }) => {
  useMapEvents({
    click: onClick,
  });
  return null;
};

const ChargerMap = ({ onMapClick, marker, chargers }) => {
  const center = useMemo(() => [36.8065, 10.1815], []);

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden shadow-sm mx-2 my-2">
      <MapContainer
        key="map-container"
        center={center}
        zoom={13}
        style={{ 
          height: "40vh",      // Reduced to 40vh for better compatibility
          width: "90%",        // Reduced width for better margins
          maxHeight: "400px",  // Reduced maximum height
          minHeight: "250px",  // Reduced minimum height
          margin: "0.5rem auto" // Smaller margins
        }}
        updateWhenZooming={false}
        updateWhenIdle={false}
        preferCanvas={true}
      >
        <TileLayer 
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          keepBuffer={30}
        />
        
        {marker && (
          <Marker 
            position={[marker.lat, marker.lng]}
            key={`marker-${marker.lat}-${marker.lng}`}
          >
            <Popup>New Charger Location</Popup>
          </Marker>
        )}

        {chargers?.map(charger => (
          <Marker 
            key={`charger-${charger.id}`}
            position={[charger.latitude, charger.longitude]}
          >
            <Popup>{charger.name}</Popup>
          </Marker>
        ))}

        {onMapClick && <MapClickHandler onClick={onMapClick} />}
      </MapContainer>
    </div>
  );
};

export default React.memo(ChargerMap);
