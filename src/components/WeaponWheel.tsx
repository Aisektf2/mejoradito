import React from 'react';
import { getGamepadLabels, type GamepadProfile } from '../game/gamepad';
import { MOLOTOV_MAX_AMMO } from '../game/molotov';
import type { WeaponId } from '../game/types';
import { WEAPON_WHEEL_SLOTS } from '../game/weapons';

interface WeaponWheelProps {
  open: boolean;
  selectedWeapon: WeaponId;
  pointerDx: number;
  pointerDy: number;
  pistolAmmo: number;
  pistolMagSize: number;
  molotovAmmo?: number;
  molotovMaxAmmo?: number;
  gamepadConnected?: boolean;
  gamepadProfile?: GamepadProfile;
  pcWheelKeyLabel?: string;
  gpWheelLabel?: string;
}

function buildRingSectorPath(
  cx: number,
  cy: number,
  rInner: number,
  rOuter: number,
  startDeg: number,
  endDeg: number,
  gapPx = 3
): string {
  const sRad = (startDeg * Math.PI) / 180;
  const eRad = (endDeg * Math.PI) / 180;
  const dOut = gapPx / rOuter;
  const dIn = gapPx / rInner;
  const a1O = sRad + dOut;
  const a2O = eRad - dOut;
  const a1I = sRad + dIn;
  const a2I = eRad - dIn;

  const x1O = cx + Math.cos(a1O) * rOuter;
  const y1O = cy + Math.sin(a1O) * rOuter;
  const x2O = cx + Math.cos(a2O) * rOuter;
  const y2O = cy + Math.sin(a2O) * rOuter;

  const x2I = cx + Math.cos(a2I) * rInner;
  const y2I = cy + Math.sin(a2I) * rInner;
  const x1I = cx + Math.cos(a1I) * rInner;
  const y1I = cy + Math.sin(a1I) * rInner;

  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${x1O.toFixed(1)} ${y1O.toFixed(1)} A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${x2O.toFixed(1)} ${y2O.toFixed(1)} L ${x2I.toFixed(1)} ${y2I.toFixed(1)} A ${rInner} ${rInner} 0 ${largeArc} 0 ${x1I.toFixed(1)} ${y1I.toFixed(1)} Z`;
}

const SECTOR_TOP_PATH = buildRingSectorPath(160, 160, 56, 138, -150, -30, 2.5);
const SECTOR_RIGHT_PATH = buildRingSectorPath(160, 160, 56, 138, -30, 90, 2.5);
const SECTOR_LEFT_PATH = buildRingSectorPath(160, 160, 56, 138, 90, 210, 2.5);

export const WeaponWheel: React.FC<WeaponWheelProps> = React.memo(({
  open,
  selectedWeapon,
  pointerDx,
  pointerDy,
  pistolAmmo,
  pistolMagSize,
  molotovAmmo = MOLOTOV_MAX_AMMO,
  molotovMaxAmmo = MOLOTOV_MAX_AMMO,
  gamepadConnected,
  gamepadProfile = 'xbox',
  pcWheelKeyLabel = 'Tab',
  gpWheelLabel,
}) => {
  if (!open) return null;

  const gpLabels = gamepadConnected ? getGamepadLabels(gamepadProfile) : null;
  const activeMeta =
    WEAPON_WHEEL_SLOTS.find((s) => s.id === selectedWeapon) ?? WEAPON_WHEEL_SLOTS[0];

  const mag = Math.hypot(pointerDx, pointerDy);
  const dotRadius = mag > 4 ? Math.min(56, mag) : 0;
  const dotX = mag > 1 ? (pointerDx / mag) * dotRadius : 0;
  const dotY = mag > 1 ? (pointerDy / mag) * dotRadius : 0;

  const leftSelected = selectedWeapon === 'unarmed';
  const topSelected = selectedWeapon === 'molotov';
  const rightSelected = selectedWeapon === 'pistol';
  const resolvedGpLabel =
    gpWheelLabel ??
    (gamepadProfile === 'playstation' ? 'L1' : gamepadProfile === 'switch' ? 'L' : 'LB');

  return (
    <div
      data-testid="weapon-wheel"
      data-slowmo="true"
      className="fixed inset-0 z-30 pointer-events-none flex items-center justify-center"
      style={{ backgroundColor: 'rgba(6, 9, 14, 0.34)' }}
    >
      <div className="relative w-[348px] h-[348px] flex items-center justify-center select-none">
        {/* Radial SVG 3-Sector Wheel */}
        <svg viewBox="0 0 320 320" className="w-full h-full drop-shadow-2xl">
          <circle
            cx="160"
            cy="160"
            r="146"
            fill="rgba(9, 13, 19, 0.86)"
            stroke="rgba(255, 255, 255, 0.14)"
            strokeWidth="1.5"
          />

          {/* Top Sector: Molotov (-150° to -30°) */}
          <path
            d={SECTOR_TOP_PATH}
            fill={topSelected ? 'rgba(249, 115, 22, 0.28)' : 'rgba(18, 25, 36, 0.92)'}
            stroke={topSelected ? '#fb923c' : 'rgba(255, 255, 255, 0.16)'}
            strokeWidth={topSelected ? '3' : '1.5'}
          />

          {/* Bottom-Right / East Sector: Pistol 9mm (-30° to +90°) */}
          <path
            d={SECTOR_RIGHT_PATH}
            fill={rightSelected ? 'rgba(245, 158, 11, 0.24)' : 'rgba(18, 25, 36, 0.92)'}
            stroke={rightSelected ? '#f59e0b' : 'rgba(255, 255, 255, 0.16)'}
            strokeWidth={rightSelected ? '3' : '1.5'}
          />

          {/* Bottom-Left / West Sector: Unarmed (+90° to +210°) */}
          <path
            d={SECTOR_LEFT_PATH}
            fill={leftSelected ? 'rgba(245, 158, 11, 0.24)' : 'rgba(18, 25, 36, 0.92)'}
            stroke={leftSelected ? '#f59e0b' : 'rgba(255, 255, 255, 0.16)'}
            strokeWidth={leftSelected ? '3' : '1.5'}
          />

          {/* Center hub */}
          <circle
            cx="160"
            cy="160"
            r="56"
            fill="rgba(8, 12, 18, 0.96)"
            stroke={topSelected ? 'rgba(251, 146, 60, 0.7)' : 'rgba(245, 158, 11, 0.55)'}
            strokeWidth="2"
          />

          {mag > 4 && (
            <circle
              cx={160 + dotX}
              cy={160 + dotY}
              r="5.5"
              fill={topSelected ? '#fb923c' : '#fbbf24'}
              stroke="#080c12"
              strokeWidth="2"
            />
          )}
        </svg>

        {/* Top slot icon & label (Molotov) */}
        <div className="absolute left-1/2 -translate-x-1/2 top-5 w-[104px] flex flex-col items-center text-center gap-1">
          <svg viewBox="0 0 48 48" className={`w-9 h-9 ${topSelected ? 'text-orange-400' : 'text-[#f4f1ea]/85'}`}>
            {/* Flame tongue */}
            <path
              fill="#fb923c"
              d="M27.5 3.5c1.8 2.4 2.8 4.4 2.1 6.7-.4 1.3-1.6 2.2-2.8 2.2-1.5 0-2.7-1.1-2.7-2.6 0-1.6 1.2-3 3.4-6.3z"
            />
            {/* Cloth rag wick */}
            <path
              fill="currentColor"
              d="M21 11.5h6l1.5 4.2h-9l1.5-4.2z"
            />
            {/* Bottle body */}
            <path
              fill="currentColor"
              d="M21.5 16h5v5.4c2.8 1.5 4.5 4 4.5 7.4V40c0 2.2-1.8 4-4 4h-6c-2.2 0-4-1.8-4-4V28.8c0-3.4 1.7-5.9 4.5-7.4V16z"
            />
          </svg>
          <span className={`text-[11px] font-extrabold uppercase tracking-wider ${topSelected ? 'text-orange-300' : 'text-[#f4f1ea]/85'}`}>
            Molotov
          </span>
          <span className="font-mono-num text-[10px] font-bold text-orange-200/85 leading-none">
            {molotovAmmo}/{molotovMaxAmmo}
          </span>
        </div>

        {/* Left slot icon & label (Unarmed) */}
        <div className="absolute left-7 bottom-[74px] w-[94px] flex flex-col items-center text-center gap-1">
          <svg viewBox="0 0 48 48" className={`w-9 h-9 ${leftSelected ? 'text-amber-400' : 'text-[#f4f1ea]/80'}`}>
            <path
              fill="currentColor"
              d="M15 21V11a2.5 2.5 0 0 1 5 0v8h1V9a2.5 2.5 0 0 1 5 0v10h1V11a2.5 2.5 0 0 1 5 0v9h1v-5a2.5 2.5 0 0 1 5 0v13.5c0 6.8-5.1 12.5-12 12.5h-2.5c-5.8 0-10.5-4.3-11.2-10l-1.2-9.5a2.4 2.4 0 0 1 4.7-.7L15 21z"
            />
          </svg>
          <span className={`text-[11px] font-extrabold uppercase tracking-wider ${leftSelected ? 'text-amber-300' : 'text-[#f4f1ea]/80'}`}>
            Sin arma
          </span>
        </div>

        {/* Right slot icon & label (Pistol 9mm) */}
        <div className="absolute right-7 bottom-[70px] w-[94px] flex flex-col items-center text-center gap-1">
          <svg viewBox="0 0 64 40" className={`w-11 h-7 ${rightSelected ? 'text-amber-400' : 'text-[#f4f1ea]/85'}`}>
            <path
              fill="currentColor"
              d="M8 10h44c1.6 0 2.8 1.2 2.8 2.7v5.6c0 1.4-1.2 2.6-2.7 2.6H34l-1.4 3.4c-.4 1-1.3 1.7-2.4 1.7H27l-3.4 10.6c-.4 1.2-1.5 2-2.8 2H13.5c-1.7 0-2.9-1.6-2.4-3.2L15 21H10c-1.1 0-2-.9-2-2v-7c0-1.1.9-2 2-2zm22 10.5h3.2l1-2.5h-3.1l-1.1 2.5z"
            />
          </svg>
          <span className={`text-[11px] font-extrabold uppercase tracking-wider ${rightSelected ? 'text-amber-300' : 'text-[#f4f1ea]/85'}`}>
            Pistola 9mm
          </span>
          <span className="font-mono-num text-[10px] font-bold text-amber-200/80 leading-none">
            {pistolAmmo}/{pistolMagSize}
          </span>
        </div>

        {/* Center active weapon readout */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-16">
          <div className={`text-[10px] font-bold uppercase tracking-widest ${topSelected ? 'text-orange-400' : 'text-amber-400'}`}>
            {activeMeta.name}
          </div>
          <div className="mt-0.5 text-[10px] text-[#f4f1ea]/65 leading-tight max-w-[92px]">
            {activeMeta.id === 'pistol'
              ? `${pistolAmmo}/${pistolMagSize} balas`
              : activeMeta.id === 'molotov'
              ? `${molotovAmmo}/${molotovMaxAmmo} botellas`
              : 'Manos libres'}
          </div>
          <div className="mt-1 text-[8px] font-bold uppercase tracking-widest text-amber-300/75">
            Lento
          </div>
        </div>

        {/* Bottom instruction hint */}
        <div
          className="absolute -bottom-9 left-1/2 -translate-x-1/2 whitespace-nowrap px-3 py-1 rounded-sm border border-white/15 text-[10px] font-bold uppercase tracking-wider text-[#f4f1ea]/85"
          style={{ backgroundColor: 'rgba(9, 13, 19, 0.92)' }}
        >
          {gpLabels
            ? `Suelta ${resolvedGpLabel} para equipar · Stick Der elegir`
            : `Mueve el Mouse para elegir · Suelta ${pcWheelKeyLabel} para equipar`}
        </div>
      </div>
    </div>
  );
});
