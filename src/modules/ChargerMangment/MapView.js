import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

// Fix for default marker icon
let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const MapView = () => {
  const [chargers, setChargers] = useState([]);

  useEffect(() => {
    const fetchChargers = async () => {
      try {
        const response = await fetch('http://localhost:8080/api/cp', {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        const data = await response.json();
        setChargers(data);
      } catch (error) {
        console.error('Error fetching chargers:', error);
      }
    };

    fetchChargers();
  }, []);

  return (
    <div className="p-4">
      <div className="h-[calc(100vh-8rem)] w-full rounded-lg overflow-hidden shadow-lg">
        <MapContainer
          center={[36.8065, 10.1815]}
          zoom={13}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {chargers.map(charger => (
            <Marker 
              key={charger.id} 
              position={[charger.latitude, charger.longitude]}
            >
              <Popup>
                <div>
                  <h3 className="font-bold">{charger.name}</h3>
                  <p>{charger.address}</p>
                  <p className="mt-2">Status: {charger.status}</p>
                  <p>Power: {charger.power}</p>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
};

export default MapView;