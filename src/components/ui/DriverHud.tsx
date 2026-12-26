'use client';

import { useEffect } from 'react';
import { car, besideCar } from '@/lib/garden';
import { useSceneStore } from '@/store/useSceneStore';
import { worldRuntime as runtime } from '../canvas/WorldState';

function Pedal({
  label,
  ariaLabel,
  axis,
  value,
}: {
  label: string;
  ariaLabel: string;
  axis: 'x' | 'y';
  value: number;
}) {
  const release = () => {
    if (runtime.touchInput[axis] === value) runtime.touchInput[axis] = 0;
  };
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      className="rx-glass pointer-events-auto touch-none rounded-2xl px-5 py-4 font-semibold text-sm active:bg-crimson"
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        runtime.touchInput[axis] = value;
      }}
      onLostPointerCapture={release}
      onPointerUp={release}
      onPointerCancel={release}
    >
      {label}
    </button>
  );
}

export default function DriverHud() {
  const telemetry = useSceneStore((s) => s.droneTelemetry);
  const hidden = useSceneStore(
    (s) =>
      s.menuOpen ||
      s.mapOpen ||
      !!s.selectedProjectId ||
      s.selectedServiceIndex !== null ||
      s.contactOpen ||
      s.studioOpen,
  );
  const driving = car.driving;
  useEffect(
    () => () => {
      runtime.touchInput.x = runtime.touchInput.y = 0;
    },
    [driving, hidden],
  );
  if (hidden || (!driving && !besideCar(telemetry.x, telemetry.z))) return null;
  return (
    <>
      <div className="absolute inset-x-0 bottom-28 md:bottom-7 flex justify-center">
        <div className="rx-glass pointer-events-auto rounded-full flex items-center gap-3 p-1.5 text-xs">
          {driving && (
            <span className="pl-3 font-mono tabular-nums">
              {telemetry.speed < 0 ? 'R ' : ''}
              {Math.round(Math.abs(telemetry.speed) * 3.6)} km/h
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              runtime.requestCar = true;
            }}
            className="flex gap-2 items-center bg-white text-black font-semibold rounded-full px-4 py-2"
          >
            <kbd className="hidden md:block rounded border border-black/30 px-1">F</kbd>
            {driving ? 'Exit car' : 'Drive car'}
          </button>
        </div>
      </div>
      {driving && (
        <>
          <div className="hidden md:block fixed top-24 inset-x-0 text-center">
            <span className="rx-glass rounded-full px-4 py-2 text-xs">
              W / S · Drive & reverse　 A / D · Steer　 Space · Brake　 Shift · Boost
            </span>
          </div>
          <div className="fixed bottom-6 inset-x-3 flex justify-between md:hidden">
            <div className="flex gap-1">
              <Pedal label="◀" ariaLabel="Steer left" axis="x" value={-1} />
              <Pedal label="▶" ariaLabel="Steer right" axis="x" value={1} />
            </div>
            <div className="flex gap-1">
              <Pedal label="Brake / R" ariaLabel="Brake or reverse" axis="y" value={-1} />
              <Pedal label="Go" ariaLabel="Accelerate forward" axis="y" value={1} />
            </div>
          </div>
        </>
      )}
    </>
  );
}
