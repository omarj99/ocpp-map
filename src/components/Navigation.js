import { Map } from 'lucide-react';
import { Link } from 'react-router-dom';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

// Set up the default Leaflet icon
let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const Navigation = () => {
    return (
        <nav>
            <Link
                to="/map"
                className="flex items-center px-4 py-2 text-gray-600 hover:bg-gray-100"
            >
                <Map className="w-5 h-5 mr-2" />
                View Map
            </Link>
        </nav>
    );
};

export default Navigation;