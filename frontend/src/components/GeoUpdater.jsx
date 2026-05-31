import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

const distanceMeters = (lat1, lng1, lat2, lng2) => {
  const toRad = (value) => (value * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const GeoUpdater = ({ orderId, userId, onLocation }) => {
  const socketRef = useRef(null);
  const lastSentRef = useRef({ time: 0, lat: null, lng: null });

  useEffect(() => {
    if (!orderId || !userId || !navigator.geolocation) return undefined;

    const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', {
      transports: ['websocket'],
      reconnection: true,
    });

    socketRef.current = socket;
    socket.emit('joinOrderRoom', orderId);

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude: lat, longitude: lng } = position.coords;
        const now = Date.now();
        const last = lastSentRef.current;
        const moved =
          last.lat === null || distanceMeters(last.lat, last.lng, lat, lng) > 12;
        const ready = now - last.time > 3500;

        if (moved && ready) {
          lastSentRef.current = { time: now, lat, lng };
          const payload = { orderId, userId, lat, lng };
          socket.emit('update-location', payload);
          if (onLocation) onLocation({ lat, lng });
        }
      },
      (error) => {
        console.warn('GeoUpdater error', error);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 3000,
        timeout: 10000,
      }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
      socket.disconnect();
    };
  }, [orderId, userId, onLocation]);

  return null;
};

export default GeoUpdater;