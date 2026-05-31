import { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const createIcon = (label, color) =>
  L.divIcon({
    html: `<div style="
      display:flex;
      align-items:center;
      justify-content:center;
      width:34px;
      height:34px;
      border-radius:50%;
      background:${color};
      color:#fff;
      font-size:16px;
      box-shadow:0 0 8px rgba(0,0,0,0.18);
      border:2px solid #fff;">${label}</div>`,
    className: '',
    iconSize: [34, 34],
    iconAnchor: [17, 17],
  });

const AutoCenter = ({ position }) => {
  const map = useMap();
  useEffect(() => {
    if (position) {
      map.setView(position, map.getZoom(), { animate: true, duration: 0.45 });
    }
  }, [position, map]);
  return null;
};

const LiveMap = ({ customerLocation, deliveryBoyLocation, height = '450px' }) => {
  const points = useMemo(() => {
    if (customerLocation && deliveryBoyLocation) return [deliveryBoyLocation, customerLocation];
    return [];
  }, [customerLocation, deliveryBoyLocation]);

  const center = deliveryBoyLocation || customerLocation || { lat: 20.5937, lng: 78.9629 };

  return (
    <div className="rounded-3xl overflow-hidden border border-gray-200 dark:border-gray-700">
      <MapContainer
        center={center}
        zoom={13}
        scrollWheelZoom={false}
        style={{ width: '100%', height }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {customerLocation && (
          <Marker position={customerLocation} icon={createIcon('🏠', '#16a34a')} />
        )}
        {deliveryBoyLocation && (
          <Marker position={deliveryBoyLocation} icon={createIcon('🚚', '#2563eb')} />
        )}
        {points.length > 0 && (
          <Polyline pathOptions={{ color: '#16a34a', weight: 5, opacity: 0.8 }} positions={points} />
        )}
        <AutoCenter position={deliveryBoyLocation || customerLocation} />
      </MapContainer>
    </div>
  );
};

export default LiveMap;