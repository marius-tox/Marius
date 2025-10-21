"use client";
import React, { useMemo, useState } from 'react';

export type BodyView = 'FRONT' | 'BACK';

export type PainPoint = {
  view: BodyView;
  xPercent: number;
  yPercent: number;
  intensity: number; // 0-10
};

type Props = {
  value: PainPoint[];
  onChange: (points: PainPoint[]) => void;
};

const bodyImages: Record<BodyView, string> = {
  FRONT: '/front_body.svg',
  BACK: '/back_body.svg',
};

export function BodyMap({ value, onChange }: Props) {
  const [view, setView] = useState<BodyView>('FRONT');
  const currentImage = useMemo(() => bodyImages[view], [view]);

  function handleClick(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPercent = ((e.clientX - rect.left) / rect.width) * 100;
    const yPercent = ((e.clientY - rect.top) / rect.height) * 100;
    const intensity = 5; // default, adjustable via slider after selection
    const newPoint: PainPoint = { view, xPercent, yPercent, intensity };
    onChange([...value, newPoint]);
  }

  function updateIntensity(index: number, intensity: number) {
    const copy = [...value];
    copy[index] = { ...copy[index], intensity };
    onChange(copy);
  }

  function removePoint(index: number) {
    const copy = value.filter((_, i) => i !== index);
    onChange(copy);
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <div className="flex gap-2">
          <button
            type="button"
            className={`px-3 py-1 rounded border ${view === 'FRONT' ? 'bg-blue-600 text-white' : ''}`}
            onClick={() => setView('FRONT')}
          >
            Front
          </button>
          <button
            type="button"
            className={`px-3 py-1 rounded border ${view === 'BACK' ? 'bg-blue-600 text-white' : ''}`}
            onClick={() => setView('BACK')}
          >
            Back
          </button>
        </div>
        <span className="text-sm text-gray-600">Click on the body to add pain points</span>
      </div>

      <div
        className="relative w-full max-w-md aspect-[3/5] bg-white rounded border overflow-hidden cursor-crosshair select-none"
        onClick={handleClick}
      >
        {/* background image */}
        {/* Use inline style background to avoid layout shift */}
        <div
          className="absolute inset-0 bg-center bg-contain bg-no-repeat"
          style={{ backgroundImage: `url(${currentImage})` }}
        />
        {/* markers */}
        {value
          .map((p, i) => ({ p, i }))
          .filter(({ p }) => p.view === view)
          .map(({ p, i }) => (
            <div
              key={i}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${p.xPercent}%`, top: `${p.yPercent}%` }}
            >
              <div
                className="w-4 h-4 rounded-full border-2 border-white shadow"
                style={{ backgroundColor: `rgba(220, 38, 38, ${Math.min(1, p.intensity / 10)})` }}
                title={`Intensity ${p.intensity}`}
              />
            </div>
          ))}
      </div>

      {/* selected points list for intensity adjustments */}
      {value.length > 0 && (
        <div className="space-y-2">
          {value.map((p, idx) => (
            <div key={idx} className="flex items-center gap-3">
              <span className="text-sm w-16">{p.view}</span>
              <input
                type="range"
                min={0}
                max={10}
                value={p.intensity}
                onChange={(e) => updateIntensity(idx, Number(e.target.value))}
              />
              <span className="text-sm w-6 text-right">{p.intensity}</span>
              <button type="button" className="text-red-600 text-sm" onClick={() => removePoint(idx)}>
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
