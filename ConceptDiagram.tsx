import React, { useState } from 'react';
import { DiagramKind } from '../data/scienceData';

interface ConceptDiagramProps {
  kind: DiagramKind;
}

export const ConceptDiagram: React.FC<ConceptDiagramProps> = ({ kind }) => {
  // Interactive states for different diagrams
  const [voltage, setVoltage] = useState(12);
  const [resistance, setResistance] = useState(6);
  const [phValue, setPhValue] = useState(7);
  const [balanced, setBalanced] = useState(false);
  const [mirrorType, setMirrorType] = useState<'concave' | 'convex'>('concave');
  const [magnetStep, setMagnetStep] = useState<'low' | 'high'>('low');
  const [lifeTab, setLifeTab] = useState<'plants' | 'humans'>('plants');

  if (kind === 'ohms-law') {
    const current = voltage / resistance;
    const clampedGlow = Math.min(1, current / 4);
    return (
      <div className="rounded-2xl bg-[var(--color-surface-muted)] border border-[var(--color-border-soft)] p-5">
        <div className="flex items-center justify-between gap-2 mb-3">
          <p className="text-sm font-semibold text-[var(--color-ink)]">
            Try Ohm’s Law: V = I × R
          </p>
          <span className="font-mono text-sm font-bold text-[var(--color-brand)] tabular-nums">
            I = {current.toFixed(2)} A
          </span>
        </div>

        <svg viewBox="0 0 360 150" className="w-full h-auto bg-white rounded-xl border border-[var(--color-border-soft)] mb-4" aria-label="Simple circuit diagram">
          <rect x="45" y="30" width="270" height="90" rx="14" fill="none" stroke="#13241B" strokeWidth="3" />
          {/* Battery */}
          <rect x="33" y="55" width="24" height="40" fill="#FFFFFF" />
          <line x1="36" y1="67" x2="54" y2="67" stroke="#0D7A48" strokeWidth="4" />
          <line x1="40" y1="81" x2="50" y2="81" stroke="#13241B" strokeWidth="3" />
          <text x="64" y="79" fontSize="12" fill="#13241B" fontFamily="IBM Plex Mono">{voltage} V</text>
          {/* Resistor */}
          <rect x="135" y="18" width="90" height="24" fill="#FFFFFF" />
          <polyline
            points="135,30 146,18 158,42 170,18 182,42 194,18 206,42 218,18 225,30"
            fill="none"
            stroke="#0D7A48"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <text x="180" y="58" textAnchor="middle" fontSize="12" fill="#13241B" fontFamily="IBM Plex Mono">R = {resistance} Ω</text>
          {/* Bulb indicator */}
          <circle cx="315" cy="75" r="18" fill={`rgba(234, 179, 8, ${0.15 + clampedGlow * 0.75})`} stroke="#13241B" strokeWidth="2.5" />
          <text x="288" y="79" textAnchor="end" fontSize="11" fill="#4A5E53" fontFamily="DM Sans">Bulb</text>
          {/* Flow arrows */}
          <text x="180" y="138" textAnchor="middle" fontSize="12" fill="#0D7A48" fontFamily="IBM Plex Mono">
            Current I = {voltage} / {resistance} = {current.toFixed(2)} A
          </text>
        </svg>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="flex justify-between text-xs font-medium text-[var(--color-ink)] mb-1.5 tabular-nums">
              <span>Voltage (V)</span>
              <span>{voltage} V</span>
            </span>
            <input
              type="range"
              min={3}
              max={24}
              step={1}
              value={voltage}
              onChange={(e) => setVoltage(Number(e.target.value))}
              className="w-full accent-[var(--color-brand)] cursor-pointer"
            />
          </label>
          <label className="block">
            <span className="flex justify-between text-xs font-medium text-[var(--color-ink)] mb-1.5 tabular-nums">
              <span>Resistance (R)</span>
              <span>{resistance} Ω</span>
            </span>
            <input
              type="range"
              min={2}
              max={12}
              step={1}
              value={resistance}
              onChange={(e) => setResistance(Number(e.target.value))}
              className="w-full accent-[var(--color-brand)] cursor-pointer"
            />
          </label>
        </div>
      </div>
    );
  }

  if (kind === 'ph-scale') {
    const typeLabel = phValue < 7 ? 'Acidic' : phValue === 7 ? 'Neutral' : 'Basic (Alkaline)';
    const example =
      phValue <= 2
        ? 'Lemon juice / Gastric juice'
        : phValue <= 5
        ? 'Vinegar / Tomato juice'
        : phValue === 6
        ? 'Milk (slightly acidic)'
        : phValue === 7
        ? 'Pure drinking water'
        : phValue <= 9
        ? 'Baking soda solution'
        : phValue <= 11
        ? 'Soapy water / Antacid'
        : 'Strong household cleaner';
    const badgeColor =
      phValue < 7 ? 'text-[#B91C1C]' : phValue === 7 ? 'text-[var(--color-brand)]' : 'text-[#0F766E]';

    return (
      <div className="rounded-2xl bg-[var(--color-surface-muted)] border border-[var(--color-border-soft)] p-5">
        <div className="flex items-center justify-between gap-2 mb-3">
          <p className="text-sm font-semibold text-[var(--color-ink)]">Interactive pH Scale</p>
          <span className={`font-mono text-sm font-bold tabular-nums ${badgeColor}`}>
            pH {phValue} · {typeLabel}
          </span>
        </div>

        <div className="h-6 rounded-lg overflow-hidden grid grid-cols-15 border border-[var(--color-border-soft)] mb-3" style={{ gridTemplateColumns: 'repeat(15, minmax(0, 1fr))' }}>
          {[
            '#DC2626', '#E11D48', '#EA580C', '#F59E0B', '#FACC15',
            '#A3E635', '#4ADE80', '#10B981', '#14B8A6', '#06B6D4',
            '#0EA5E9', '#3B82F6', '#4F46E5', '#6D28D9', '#5B21B6',
          ].map((col, idx) => (
            <div
              key={idx}
              className={`h-full transition-opacity ${idx === phValue ? 'ring-2 ring-inset ring-black/70 opacity-100' : 'opacity-65'}`}
              style={{ backgroundColor: col }}
            />
          ))}
        </div>

        <label className="block mb-3">
          <span className="sr-only">Choose pH value from 0 to 14</span>
          <input
            type="range"
            min={0}
            max={14}
            step={1}
            value={phValue}
            onChange={(e) => setPhValue(Number(e.target.value))}
            className="w-full accent-[var(--color-brand)] cursor-pointer"
          />
          <div className="flex justify-between text-[11px] text-[var(--color-ink-muted)] mt-1 tabular-nums">
            <span>0 Strong Acid</span>
            <span>7 Neutral</span>
            <span>14 Strong Base</span>
          </div>
        </label>

        <div className="bg-white rounded-xl border border-[var(--color-border-soft)] px-4 py-3 text-sm">
          <span className="text-[var(--color-ink-muted)]">Everyday example: </span>
          <strong className="text-[var(--color-ink)]">{example}</strong>
        </div>
      </div>
    );
  }

  if (kind === 'chemical-balance') {
    const leftFe = balanced ? 3 : 1;
    const leftH = balanced ? 8 : 2;
    const leftO = balanced ? 4 : 1;
    return (
      <div className="rounded-2xl bg-[var(--color-surface-muted)] border border-[var(--color-border-soft)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <p className="text-sm font-semibold text-[var(--color-ink)]">See Balancing in Action</p>
          <div className="flex p-1 bg-white border border-[var(--color-border-soft)] rounded-lg">
            <button
              type="button"
              onClick={() => setBalanced(false)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                !balanced ? 'bg-[var(--color-brand)] text-white' : 'text-[var(--color-ink-muted)]'
              }`}
            >
              Unbalanced
            </button>
            <button
              type="button"
              onClick={() => setBalanced(true)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                balanced ? 'bg-[var(--color-brand)] text-white' : 'text-[var(--color-ink-muted)]'
              }`}
            >
              Balanced
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[var(--color-border-soft)] p-4 text-center mb-4">
          <p className="font-mono text-base sm:text-lg font-semibold text-[var(--color-ink)]">
            {balanced ? '3Fe + 4H₂O → Fe₃O₄ + 4H₂' : 'Fe + H₂O → Fe₃O₄ + H₂'}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5 text-center text-xs tabular-nums">
          {[
            { el: 'Fe atoms', left: leftFe, right: 3 },
            { el: 'H atoms', left: leftH, right: balanced ? 8 : 2 },
            { el: 'O atoms', left: leftO, right: 4 },
          ].map((row) => {
            const match = row.left === row.right;
            return (
              <div key={row.el} className="bg-white rounded-xl border border-[var(--color-border-soft)] p-3">
                <p className="text-[var(--color-ink-muted)] mb-1">{row.el}</p>
                <p className="font-mono font-bold text-sm text-[var(--color-ink)]">
                  {row.left} = {row.right}
                </p>
                <p className={`mt-1 font-medium ${match ? 'text-[var(--color-brand)]' : 'text-[#B91C1C]'}`}>
                  {match ? 'Matched' : 'Not equal'}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (kind === 'mirror-optics') {
    return (
      <div className="rounded-2xl bg-[var(--color-surface-muted)] border border-[var(--color-border-soft)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <p className="text-sm font-semibold text-[var(--color-ink)]">Mirror Ray Preview</p>
          <div className="flex p-1 bg-white border border-[var(--color-border-soft)] rounded-lg">
            <button
              type="button"
              onClick={() => setMirrorType('concave')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                mirrorType === 'concave' ? 'bg-[var(--color-brand)] text-white' : 'text-[var(--color-ink-muted)]'
              }`}
            >
              Concave
            </button>
            <button
              type="button"
              onClick={() => setMirrorType('convex')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                mirrorType === 'convex' ? 'bg-[var(--color-brand)] text-white' : 'text-[var(--color-ink-muted)]'
              }`}
            >
              Convex
            </button>
          </div>
        </div>

        <svg viewBox="0 0 360 150" className="w-full h-auto bg-white rounded-xl border border-[var(--color-border-soft)] mb-3" aria-label={`${mirrorType} mirror ray diagram`}>
          <line x1="20" y1="75" x2="340" y2="75" stroke="#CBD5D0" strokeWidth="1.5" strokeDasharray="4 4" />
          {mirrorType === 'concave' ? (
            <>
              <path d="M250,20 Q285,75 250,130" fill="none" stroke="#13241B" strokeWidth="4" />
              <line x1="40" y1="45" x2="262" y2="45" stroke="#0D7A48" strokeWidth="2.5" />
              <line x1="40" y1="105" x2="262" y2="105" stroke="#0D7A48" strokeWidth="2.5" />
              <line x1="262" y1="45" x2="170" y2="75" stroke="#0D7A48" strokeWidth="2.5" />
              <line x1="262" y1="105" x2="170" y2="75" stroke="#0D7A48" strokeWidth="2.5" />
              <circle cx="170" cy="75" r="4.5" fill="#B45309" />
              <text x="170" y="96" textAnchor="middle" fontSize="11" fill="#13241B" fontFamily="IBM Plex Mono">Focus (F)</text>
            </>
          ) : (
            <>
              <path d="M245,20 Q210,75 245,130" fill="none" stroke="#13241B" strokeWidth="4" />
              <line x1="40" y1="45" x2="233" y2="45" stroke="#0D7A48" strokeWidth="2.5" />
              <line x1="40" y1="105" x2="233" y2="105" stroke="#0D7A48" strokeWidth="2.5" />
              <line x1="233" y1="45" x2="120" y2="15" stroke="#0D7A48" strokeWidth="2.5" />
              <line x1="233" y1="105" x2="120" y2="135" stroke="#0D7A48" strokeWidth="2.5" />
              <line x1="233" y1="45" x2="305" y2="75" stroke="#4A5E53" strokeWidth="1.5" strokeDasharray="3 3" />
              <line x1="233" y1="105" x2="305" y2="75" stroke="#4A5E53" strokeWidth="1.5" strokeDasharray="3 3" />
              <circle cx="305" cy="75" r="4.5" fill="#B45309" />
              <text x="305" y="96" textAnchor="middle" fontSize="11" fill="#13241B" fontFamily="IBM Plex Mono">Virtual F</text>
            </>
          )}
        </svg>

        <p className="text-xs sm:text-sm text-[var(--color-ink-muted)]">
          {mirrorType === 'concave'
            ? 'Concave mirrors pull parallel light rays inward to a real focus point (used in torches and dentist mirrors).'
            : 'Convex mirrors spread rays outward for a wide, upright view (used in car rear-view mirrors).'}
        </p>
      </div>
    );
  }

  if (kind === 'life-processes') {
    return (
      <div className="rounded-2xl bg-[var(--color-surface-muted)] border border-[var(--color-border-soft)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <p className="text-sm font-semibold text-[var(--color-ink)]">Quick Transport Comparison</p>
          <div className="flex p-1 bg-white border border-[var(--color-border-soft)] rounded-lg">
            <button
              type="button"
              onClick={() => setLifeTab('plants')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                lifeTab === 'plants' ? 'bg-[var(--color-brand)] text-white' : 'text-[var(--color-ink-muted)]'
              }`}
            >
              Plants
            </button>
            <button
              type="button"
              onClick={() => setLifeTab('humans')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                lifeTab === 'humans' ? 'bg-[var(--color-brand)] text-white' : 'text-[var(--color-ink-muted)]'
              }`}
            >
              Humans
            </button>
          </div>
        </div>
        {lifeTab === 'plants' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="bg-white rounded-xl border border-[var(--color-border-soft)] p-4">
              <p className="font-semibold text-[var(--color-brand)] mb-1">Xylem (Water)</p>
              <p className="text-xs text-[var(--color-ink-muted)] leading-relaxed">
                Moves water and minerals upward only, from roots to leaves, helped by transpiration.
              </p>
            </div>
            <div className="bg-white rounded-xl border border-[var(--color-border-soft)] p-4">
              <p className="font-semibold text-[#B45309] mb-1">Phloem (Food)</p>
              <p className="text-xs text-[var(--color-ink-muted)] leading-relaxed">
                Moves prepared food (sugars) both upward and downward from leaves to all plant parts.
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-[var(--color-border-soft)] p-4 text-sm">
            <p className="font-semibold text-[var(--color-ink)] mb-2">4-Chambered Human Heart Flow</p>
            <p className="font-mono text-xs text-[var(--color-brand)] leading-relaxed">
              Body → Right Atrium → Right Ventricle → Lungs (gets O₂) → Left Atrium → Left Ventricle → Whole Body
            </p>
          </div>
        )}
      </div>
    );
  }

  if (kind === 'magnetic-field') {
    return (
      <div className="rounded-2xl bg-[var(--color-surface-muted)] border border-[var(--color-border-soft)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <p className="text-sm font-semibold text-[var(--color-ink)]">Current Strength & Magnetic Field</p>
          <div className="flex p-1 bg-white border border-[var(--color-border-soft)] rounded-lg">
            <button
              type="button"
              onClick={() => setMagnetStep('low')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                magnetStep === 'low' ? 'bg-[var(--color-brand)] text-white' : 'text-[var(--color-ink-muted)]'
              }`}
            >
              Low Current
            </button>
            <button
              type="button"
              onClick={() => setMagnetStep('high')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                magnetStep === 'high' ? 'bg-[var(--color-brand)] text-white' : 'text-[var(--color-ink-muted)]'
              }`}
            >
              High Current
            </button>
          </div>
        </div>
        <svg viewBox="0 0 320 120" className="w-full h-auto bg-white rounded-xl border border-[var(--color-border-soft)] mb-2" aria-label="Concentric magnetic field lines around a wire">
          {(magnetStep === 'high' ? [18, 28, 38, 48] : [24, 44]).map((r) => (
            <circle key={r} cx="160" cy="60" r={r} fill="none" stroke="#0D7A48" strokeWidth="2" opacity={magnetStep === 'high' ? 0.9 : 0.65} />
          ))}
          <circle cx="160" cy="60" r="7" fill="#13241B" />
          <text x="160" y="64" textAnchor="middle" fontSize="10" fill="#FFFFFF" fontFamily="IBM Plex Mono">I</text>
        </svg>
        <p className="text-xs text-[var(--color-ink-muted)]">
          {magnetStep === 'high'
            ? 'Higher current pulls magnetic field circles closer together, meaning a stronger field.'
            : 'Lower current creates fewer, more spaced-out field lines (weaker magnetic pull).'}
        </p>
      </div>
    );
  }

  // Crisp structured visual reference cards for remaining chapters
  if (kind === 'reactivity') {
    const order = ['K (Most reactive)', 'Na', 'Ca', 'Mg', 'Al', 'Zn', 'Fe', 'Cu', 'Ag', 'Au (Least reactive)'];
    return (
      <div className="rounded-2xl bg-[var(--color-surface-muted)] border border-[var(--color-border-soft)] p-5">
        <p className="text-sm font-semibold text-[var(--color-ink)] mb-3">Metal Reactivity Order</p>
        <div className="flex flex-wrap gap-2">
          {order.map((m, idx) => (
            <span
              key={m}
              className="px-3 py-1.5 rounded-lg bg-white border border-[var(--color-border-soft)] text-xs font-mono font-medium text-[var(--color-ink)]"
            >
              {idx + 1}. {m}
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'carbon-bonds') {
    return (
      <div className="rounded-2xl bg-[var(--color-surface-muted)] border border-[var(--color-border-soft)] p-5">
        <p className="text-sm font-semibold text-[var(--color-ink)] mb-3">Carbon Bond Patterns</p>
        <div className="grid grid-cols-3 gap-2.5 text-center">
          {[
            { name: 'Alkane (single)', formula: 'C—C', eg: 'Ethane C₂H₆' },
            { name: 'Alkene (double)', formula: 'C=C', eg: 'Ethene C₂H₄' },
            { name: 'Alkyne (triple)', formula: 'C≡C', eg: 'Ethyne C₂H₂' },
          ].map((b) => (
            <div key={b.name} className="bg-white rounded-xl border border-[var(--color-border-soft)] p-3">
              <p className="font-mono text-base font-bold text-[var(--color-brand)]">{b.formula}</p>
              <p className="text-xs font-semibold text-[var(--color-ink)] mt-1">{b.name}</p>
              <p className="text-[11px] text-[var(--color-ink-muted)] mt-0.5">{b.eg}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'nerve-reflex') {
    return (
      <div className="rounded-2xl bg-[var(--color-surface-muted)] border border-[var(--color-border-soft)] p-5">
        <p className="text-sm font-semibold text-[var(--color-ink)] mb-3">Reflex Arc Step-by-Step</p>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-xs">
          {['1. Skin detects heat', '2. Sensory neuron', '3. Spinal cord', '4. Motor neuron', '5. Muscle pulls back'].map((step) => (
            <div key={step} className="bg-white rounded-xl border border-[var(--color-border-soft)] p-2.5 font-medium text-[var(--color-ink)]">
              {step}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-[var(--color-surface-muted)] border border-[var(--color-border-soft)] p-5">
      <p className="text-sm font-semibold text-[var(--color-ink)] mb-3">Quick Reproduction Map</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div className="bg-white rounded-xl border border-[var(--color-border-soft)] p-3.5">
          <p className="font-semibold text-[var(--color-brand)] mb-1">Asexual (1 parent)</p>
          <p className="text-[var(--color-ink-muted)]">Binary fission (Amoeba) · Budding (Yeast) · Spores (Bread mould)</p>
        </div>
        <div className="bg-white rounded-xl border border-[var(--color-border-soft)] p-3.5">
          <p className="font-semibold text-[var(--color-ink)] mb-1">Sexual (2 parents)</p>
          <p className="text-[var(--color-ink-muted)]">Pollen + Ovule → Seed (inside Fruit) · Creates helpful variation</p>
        </div>
      </div>
    </div>
  );
};
