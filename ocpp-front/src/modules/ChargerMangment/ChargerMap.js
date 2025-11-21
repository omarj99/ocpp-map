import React from "react";
import MapProvider from "./MapProvider";

const ChargerMap = ({ marker, onMapClick }) => {
  return (
    <div className="overflow-hidden shadow-sm mx-2 my-2">
      <MapProvider
        marker={marker}
        onMapClick={onMapClick}
        zoom={13}
        height="40vh"
      />
    </div>

    
  );

  
};



export default ChargerMap;
