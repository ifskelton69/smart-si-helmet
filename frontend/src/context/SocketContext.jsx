import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [latestSensor, setLatestSensor] = useState(null);
  const [activeAccident, setActiveAccident] = useState(null);

  useEffect(() => {
    if (!user) {
      setSocket((prev) => {
        if (prev) prev.disconnect();
        return null;
      });
      setConnected(false);
      setActiveAccident(null);
      return;
    }

    const socketUrl = import.meta.env.VITE_SOCKET_URL || window.location.origin;
    const instance = io(socketUrl, {
      transports: ['websocket', 'polling'],
      autoConnect: true,
    });

    instance.on('connect', () => {
      setConnected(true);
      instance.emit('join:user', user._id);
      if (user.role === 'admin') {
        instance.emit('join:admin');
      }
    });

    instance.on('disconnect', () => {
      setConnected(false);
    });

    instance.on('sensor:update', (reading) => {
      setLatestSensor(reading);
    });

    instance.on('accident:detected', (event) => {
      if (['countdown', 'active', 'response_initiated'].includes(event.eventStatus)) {
        setActiveAccident(event);
      }
    });

    instance.on('accident:updated', (event) => {
      setActiveAccident((prev) => {
        if (!prev || prev._id !== event._id) return prev;
        if (event.eventStatus === 'cancelled' || event.eventStatus === 'resolved') {
          return null;
        }
        return event;
      });
    });

    setSocket(instance);

    return () => {
      instance.disconnect();
    };
  }, [user]);

  return (
    <SocketContext.Provider
      value={{
        socket,
        connected,
        latestSensor,
        activeAccident,
        setActiveAccident,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error('useSocket must be used inside SocketProvider');
  return ctx;
}
