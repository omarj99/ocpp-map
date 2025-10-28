import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icon - using CDN URLs that work in all environments
let DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34]
});
L.Marker.prototype.options.icon = DefaultIcon;

const MapView = () => {
  const [chargers, setChargers] = useState([]);
  const [loading, setLoading] = useState(true);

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
      } finally {
        setLoading(false);
      }
    };

    fetchChargers();
  }, []);

  return (
    <div className="fixed top-16 left-64 right-0 bottom-0">
      <div className="w-full h-full p-6 flex flex-col">
        <h2 className="text-2xl font-bold mb-4 text-gray-800">Charging Network Map</h2>
        <div className="flex-1 border-2 border-gray-200 rounded-lg overflow-hidden shadow-md relative">
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75 z-10">
              <div className="text-lg text-gray-600">Loading map...</div>
            </div>
          )}
          <MapContainer 
            center={[36.8065, 10.1815]}
            zoom={13}
            style={{ 
              height: "100%",
              width: "100%"
            }}
            scrollWheelZoom={true}
          >
            <TileLayer 
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
            {chargers.map(charger => (
              <Marker 
                key={charger.id} 
                position={[charger.latitude, charger.longitude]}
              >
                <Popup>
                  <div className="p-2">
                    <h3 className="font-bold text-lg mb-1">{charger.name}</h3>
                    <p className="text-sm text-gray-600 mb-2">{charger.address}</p>
                    <div className="border-t pt-2 mt-2">
                      <p className="text-sm"><span className="font-semibold">Status:</span> {charger.status}</p>
                      <p className="text-sm"><span className="font-semibold">Power:</span> {charger.power}</p>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </div>
    </div>
  );
};

export default MapView;