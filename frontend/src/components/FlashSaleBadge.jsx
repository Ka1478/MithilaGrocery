// frontend/src/components/FlashSaleBadge.jsx
import React, { useState, useEffect } from 'react';
import { Zap } from 'lucide-react';

const FlashSaleBadge = ({ endsAt, compact = false }) => {
  const [timeLeft, setTimeLeft] = useState(null);
  const [expired, setExpired]   = useState(false);

  useEffect(() => {
    if (!endsAt) return;

    const calc = () => {
      const diff = new Date(endsAt) - new Date();
      if (diff <= 0) { setExpired(true); setTimeLeft(null); return; }

      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTimeLeft({ h, m, s, total: diff });
    };

    calc();
    const interval = setInterval(calc, 1000);
    return () => clearInterval(interval);
  }, [endsAt]);

  if (expired || !timeLeft) return null;

  const isUrgent = timeLeft.total < 3600000; // less than 1 hour

  if (compact) {
    return (
      <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black ${
        isUrgent
          ? 'bg-red-500 text-white animate-pulse'
          : 'bg-orange-400 text-white'
      }`}>
        <Zap size={8} fill="white" />
        {timeLeft.h > 0
          ? `${timeLeft.h}h ${timeLeft.m}m`
          : `${timeLeft.m}m ${timeLeft.s}s`}
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-black ${
      isUrgent
        ? 'bg-red-500 text-white animate-pulse'
        : 'bg-gradient-to-r from-orange-400 to-red-500 text-white'
    }`}>
      <Zap size={12} fill="white" />
      <span>FLASH SALE ends in:</span>
      <div className="flex items-center gap-1">
        {timeLeft.h > 0 && (
          <>
            <span className="bg-white/20 px-1.5 py-0.5 rounded font-black">
              {String(timeLeft.h).padStart(2, '0')}h
            </span>
          </>
        )}
        <span className="bg-white/20 px-1.5 py-0.5 rounded font-black">
          {String(timeLeft.m).padStart(2, '0')}m
        </span>
        <span className="bg-white/20 px-1.5 py-0.5 rounded font-black">
          {String(timeLeft.s).padStart(2, '0')}s
        </span>
      </div>
    </div>
  );
};

export default FlashSaleBadge;