import React from 'react';

interface SkyBackdropProps {
  reduceMotion: boolean;
}

export const SkyBackdrop: React.FC<SkyBackdropProps> = ({ reduceMotion }) => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-gradient-to-b from-[#d8eceb] via-[#edf7f7] to-[#f8fbfb]"
    >
      {/* Soft atmospheric daylight glow */}
      <div
        className="absolute -top-24 right-16 h-80 w-80 rounded-full opacity-70"
        style={{
          background:
            'radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(232,244,244,0.35) 60%, rgba(232,244,244,0) 100%)',
        }}
      />

      {/* Upper left soft cloud */}
      <svg
        viewBox="0 0 360 120"
        className={`absolute -left-10 top-12 w-72 text-white/80 ${
          reduceMotion ? '' : 'animate-cloud-slow'
        }`}
        fill="currentColor"
      >
        <path d="M55 95h250c20 0 35-14 35-32 0-16-12-30-28-32-6-18-24-31-45-31-18 0-34 9-42 23-8-5-18-8-29-8-25 0-46 18-50 42-19 2-33 17-33 35 0 1 0 2 .1 3H55z" />
      </svg>

      {/* Upper right soft cloud */}
      <svg
        viewBox="0 0 320 110"
        className={`absolute right-8 top-20 w-64 text-white/70 ${
          reduceMotion ? '' : 'animate-cloud-reverse'
        }`}
        fill="currentColor"
      >
        <path d="M40 92h230c19 0 34-13 34-30 0-15-11-28-27-30-6-17-22-29-42-29-17 0-32 9-39 22-8-4-17-7-27-7-23 0-42 17-46 39-18 2-31 16-31 33 0 .8 0 1.5.1 2H40z" />
      </svg>

      {/* Lower horizon cloud bank */}
      <svg
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 h-28 w-full text-white/85"
        fill="currentColor"
      >
        <path d="M0 110 C120 55, 260 65, 360 100 C470 40, 650 45, 760 95 C880 35, 1080 50, 1210 92 C1310 60, 1390 70, 1440 95 L1440 160 L0 160 Z" />
      </svg>
    </div>
  );
};
