// src/NewChargerMap.jsx (or whatever your original component was)
import React, { useState } from "react";
import MapProvider from "./MapProvider"; // your new reusable map component

const ChargerMap = () => {
  const [selectedMarker, setSelectedMarker] = useState(null);

  const handleMapClick = (e) => {
    setSelectedMarker({ lat: e.latlng.lat, lng: e.latlng.lng });
  };

  return (


    <div className=" overflow-hidden shadow-sm mx-2 my-2">
      <MapProvider
        marker={selectedMarker}       // pass selected marker if any
        onMapClick={handleMapClick}   // handle clicks on map
        zoom={13}                     // optional, default 13
        height="40vh"                 // optional, match previous style
      />
    </div>
  );
};

export default ChargerMap;
