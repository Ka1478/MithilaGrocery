import { useEffect, useRef } from 'react';
import { Wrapper, Status } from '@googlemaps/react-wrapper';

const renderLoader = (status) => {
  if (status === Status.LOADING) return <div className="h-96 w-full flex items-center justify-center text-gray-500">Loading map...</div>;
  if (status === Status.FAILURE) return <div className="h-96 w-full flex items-center justify-center text-red-500">Unable to load map</div>;
  return null;
};

const createOrUpdateMarker = (map, markerRef, position, label, color) => {
  if (!position) return null;
  if (markerRef.current) {
    markerRef.current.setPosition(position);
    return markerRef.current;
  }
  const marker = new window.google.maps.Marker({
    position,
    map,
    label: {
      text: label,
      color: '#ffffff',
      fontSize: '14px',
      fontWeight: 'bold',
    },
    icon: {
      path: window.google.maps.SymbolPath.CIRCLE,
      scale: 10,
      fillColor: color,
      fillOpacity: 1,
      strokeColor: '#ffffff',
      strokeWeight: 2,
    },
  });
  markerRef.current = marker;
  return marker;
};

const TrackingMap = ({ driverLocation, customerLocation, storeLocation }) => {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const driverMarker = useRef(null);
  const customerMarker = useRef(null);
  const storeMarker = useRef(null);
  const directionsRenderer = useRef(null);

  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY; 
  
  useEffect(() => {
    if (!mapInstance.current && window.google && mapRef.current) {
      mapInstance.current = new window.google.maps.Map(mapRef.current, {
        center: customerLocation || driverLocation || storeLocation || { lat: 22.5726, lng: 88.3639 },
        zoom: 13,
        disableDefaultUI: true,
      });
    }
  }, [customerLocation, driverLocation, storeLocation]);

  useEffect(() => {
    if (!mapInstance.current || !window.google) return;

    const map = mapInstance.current;
    const positions = [];

    if (driverLocation) {
      createOrUpdateMarker(map, driverMarker, driverLocation, '🚗', '#16a34a');
      positions.push(driverLocation);
    }
    if (customerLocation) {
      createOrUpdateMarker(map, customerMarker, customerLocation, '🏠', '#eab308');
      positions.push(customerLocation);
    }
    if (storeLocation) {
      createOrUpdateMarker(map, storeMarker, storeLocation, '🏪', '#2563eb');
      positions.push(storeLocation);
    }

    if (positions.length) {
      const bounds = new window.google.maps.LatLngBounds();
      positions.forEach((pos) => bounds.extend(pos));
      map.fitBounds(bounds, 80);
    }

    if (driverLocation && customerLocation) {
      if (!directionsRenderer.current) {
        directionsRenderer.current = new window.google.maps.DirectionsRenderer({
          map,
          suppressMarkers: true,
          polylineOptions: { strokeColor: '#16a34a', strokeWeight: 5 },
        });
      }
      const directionsService = new window.google.maps.DirectionsService();
      directionsService.route(
        {
          origin: driverLocation,
          destination: customerLocation,
          travelMode: window.google.maps.TravelMode.DRIVING,
        },
        (result, status) => {
          if (status === 'OK' && directionsRenderer.current) {
            directionsRenderer.current.setDirections(result);
          }
        }
      );
    } else if (directionsRenderer.current) {
      directionsRenderer.current.set('directions', null);
    }
  }, [driverLocation, customerLocation, storeLocation]);

  return (
    <Wrapper apiKey={apiKey} render={renderLoader}>
      <div ref={mapRef} className="w-full h-full rounded-3xl overflow-hidden" style={{ minHeight: '380px' }} />
    </Wrapper>
  );
};

export default TrackingMap;