// src/MapView.jsx

import MapProvider from "./MapProvider";

const MapView = () => {
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="w-full max-w-7xl mx-auto p-6 flex flex-col">
        <h2 className="text-2xl font-bold mb-4 text-gray-800">Charging Network Map</h2>
        <MapProvider zoom={8} height="70vh" />
      </div>
    </div>
  );
};

export default MapView;
