import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  EyeOff,
  Grid,
  Minus,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react';
import {
  BACKGROUND_STARS,
  CONSTELLATIONS,
  SKY_SEASON_FILTERS,
  type ConstellationData,
  type SkySeason,
} from '../data/constellations';
import { cn } from '../lib/utils';
import { ASTRO_EASE } from './MotionPrimitives';

const VIEW_WIDTH = 1000;
const VIEW_HEIGHT = 620;
const EXPLORED_STORAGE_KEY = 'astrobrain-explored-constellations';

function getStarTintColor(tint?: 'blue' | 'white' | 'gold' | 'amber'): string {
  switch (tint) {
    case 'blue':
      return '#B7D4FF';
    case 'gold':
      return '#FFE4A3';
    case 'amber':
      return '#FFB885';
    default:
      return '#F5F7FF';
  }
}

function getStarRadius(magnitude: number, active: boolean): number {
  const base = Math.max(2.3, 5.2 - magnitude * 0.72);
  return active ? base + 0.9 : base;
}

export interface VirtualSkyMapProps {
  compact?: boolean;
}

export function VirtualSkyMap({ compact = false }: VirtualSkyMapProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const closeCardBtnRef = useRef<HTMLButtonElement>(null);

  const [seasonFilter, setSeasonFilter] = useState<SkySeason>('all');
  const [showLines, setShowLines] = useState(true);
  const [showGrid, setShowGrid] = useState(true);
  const [showLabels, setShowLabels] = useState(true);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [exploredIds, setExploredIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(EXPLORED_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
    } catch {
      return [];
    }
  });

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragState = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    origPanX: number;
    origPanY: number;
  }>({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    origPanX: 0,
    origPanY: 0,
  });

  const visibleConstellations = useMemo(() => {
    if (seasonFilter === 'all') return CONSTELLATIONS;
    return CONSTELLATIONS.filter((c) => c.season === seasonFilter);
  }, [seasonFilter]);

  const selectedConstellation = useMemo(
    () => CONSTELLATIONS.find((c) => c.id === selectedId) ?? null,
    [selectedId]
  );

  useEffect(() => {
    if (
      selectedId &&
      seasonFilter !== 'all' &&
      !visibleConstellations.some((c) => c.id === selectedId)
    ) {
      setSelectedId(null);
    }
  }, [seasonFilter, selectedId, visibleConstellations]);

  useEffect(() => {
    if (!selectedId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedId]);

  const selectConstellation = useCallback((constellation: ConstellationData) => {
    setSelectedId(constellation.id);
    setExploredIds((prev) => {
      if (prev.includes(constellation.id)) return prev;
      const next = [...prev, constellation.id];
      try {
        localStorage.setItem(EXPLORED_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota issues
      }
      return next;
    });
  }, []);

  const handleCycleSelected = (direction: -1 | 1) => {
    const list = visibleConstellations;
    if (list.length === 0) return;
    const currentIndex = list.findIndex((c) => c.id === selectedId);
    const nextIndex =
      currentIndex === -1
        ? 0
        : (currentIndex + direction + list.length) % list.length;
    selectConstellation(list[nextIndex]);
  };

  const clampPan = useCallback((nextX: number, nextY: number, currentZoom: number) => {
    const maxOffsetX = ((currentZoom - 1) * VIEW_WIDTH) / 2 + 80;
    const maxOffsetY = ((currentZoom - 1) * VIEW_HEIGHT) / 2 + 60;
    return {
      x: Math.max(-maxOffsetX, Math.min(maxOffsetX, nextX)),
      y: Math.max(-maxOffsetY, Math.min(maxOffsetY, nextY)),
    };
  }, []);

  const handleZoomChange = (delta: number) => {
    setZoom((prev) => {
      const next = Number(Math.max(1, Math.min(2.2, prev + delta)).toFixed(2));
      setPan((p) => clampPan(p.x, p.y, next));
      return next;
    });
  };

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if ((e.target as HTMLElement).closest('[data-constellation-hit="true"]')) {
      return;
    }
    dragState.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      origPanX: pan.x,
      origPanY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragState.current.active || !stageRef.current) return;
    const dx = e.clientX - dragState.current.startX;
    const dy = e.clientY - dragState.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragState.current.moved = true;
    }
    const rect = stageRef.current.getBoundingClientRect();
    const scaleX = VIEW_WIDTH / Math.max(1, rect.width);
    const scaleY = VIEW_HEIGHT / Math.max(1, rect.height);
    setPan(
      clampPan(
        dragState.current.origPanX + dx * scaleX,
        dragState.current.origPanY + dy * scaleY,
        zoom
      )
    );
  };

  const handlePointerUp = () => {
    dragState.current.active = false;
  };

  const popupPlacement = useMemo(() => {
    if (!selectedConstellation) return null;
    const xs = selectedConstellation.stars.map((s) => s.x);
    const ys = selectedConstellation.stars.map((s) => s.y);
    const centerX = (Math.min(...xs) + Math.max(...xs)) / 2;
    const centerY = (Math.min(...ys) + Math.max(...ys)) / 2;

    const transformedX = (centerX - VIEW_WIDTH / 2) * zoom + VIEW_WIDTH / 2 + pan.x;
    const transformedY = (centerY - VIEW_HEIGHT / 2) * zoom + VIEW_HEIGHT / 2 + pan.y;

    const pctX = Math.max(6, Math.min(94, (transformedX / VIEW_WIDTH) * 100));
    const pctY = Math.max(10, Math.min(90, (transformedY / VIEW_HEIGHT) * 100));

    const placeRight = pctX < 52;
    const placeTop = pctY > 56;

    return {
      anchorX: pctX,
      anchorY: pctY,
      placeRight,
      placeTop,
    };
  }, [pan.x, pan.y, selectedConstellation, zoom]);

  return (
    <div className="space-y-5">
      {/* Control Toolbar */}
      <div className="astro-surface p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="ცის სეზონის ფილტრი"
        >
          {SKY_SEASON_FILTERS.map((filter) => {
            const active = seasonFilter === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                onClick={() => setSeasonFilter(filter.id)}
                className={cn(
                  'h-9 px-3 rounded-[6px] text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3478F6]',
                  active
                    ? 'bg-[#3478F6] text-white'
                    : 'bg-[#0A1022] border border-[rgba(100,130,255,0.18)] text-[#A4AEC4] hover:text-[#F5F7FF]'
                )}
              >
                {filter.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowLines((v) => !v)}
              aria-pressed={showLines}
              className={cn(
                'h-9 px-2.5 rounded-[6px] border text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer',
                showLines
                  ? 'bg-[#3478F6]/15 border-[#3478F6]/50 text-[#F5F7FF]'
                  : 'bg-[#0A1022] border-[rgba(100,130,255,0.18)] text-[#A4AEC4]'
              )}
            >
              {showLines ? <Eye className="w-3.5 h-3.5 text-[#3478F6]" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>ხაზები</span>
            </button>

            <button
              type="button"
              onClick={() => setShowLabels((v) => !v)}
              aria-pressed={showLabels}
              className={cn(
                'h-9 px-2.5 rounded-[6px] border text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer',
                showLabels
                  ? 'bg-[#3478F6]/15 border-[#3478F6]/50 text-[#F5F7FF]'
                  : 'bg-[#0A1022] border-[rgba(100,130,255,0.18)] text-[#A4AEC4]'
              )}
            >
              <Compass className="w-3.5 h-3.5 text-[#3478F6]" aria-hidden="true" />
              <span>სახელები</span>
            </button>

            <button
              type="button"
              onClick={() => setShowGrid((v) => !v)}
              aria-pressed={showGrid}
              className={cn(
                'h-9 px-2.5 rounded-[6px] border text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer',
                showGrid
                  ? 'bg-[#3478F6]/15 border-[#3478F6]/50 text-[#F5F7FF]'
                  : 'bg-[#0A1022] border-[rgba(100,130,255,0.18)] text-[#A4AEC4]'
              )}
            >
              <Grid className="w-3.5 h-3.5 text-[#3478F6]" aria-hidden="true" />
              <span>ბადე</span>
            </button>
          </div>

          <div className="flex items-center gap-1 border-l border-[rgba(100,130,255,0.18)] pl-2">
            <button
              type="button"
              onClick={() => handleZoomChange(-0.25)}
              disabled={zoom <= 1}
              aria-label="დაპატარავება"
              className="w-9 h-9 inline-flex items-center justify-center rounded-[6px] bg-[#0A1022] border border-[rgba(100,130,255,0.18)] text-[#A4AEC4] hover:text-[#F5F7FF] disabled:opacity-40 cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="w-12 text-center text-xs font-mono tabular-nums text-[#F5F7FF]">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => handleZoomChange(0.25)}
              disabled={zoom >= 2.2}
              aria-label="გადიდება"
              className="w-9 h-9 inline-flex items-center justify-center rounded-[6px] bg-[#0A1022] border border-[rgba(100,130,255,0.18)] text-[#A4AEC4] hover:text-[#F5F7FF] disabled:opacity-40 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleResetView}
              aria-label="საწყისი ხედის დაბრუნება"
              className="w-9 h-9 inline-flex items-center justify-center rounded-[6px] bg-[#0A1022] border border-[rgba(100,130,255,0.18)] text-[#A4AEC4] hover:text-[#F5F7FF] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Interactive Celestial Dome Stage */}
      <div
        ref={stageRef}
        className={cn(
          'relative w-full overflow-hidden rounded-[8px] border border-[rgba(100,130,255,0.24)] bg-[#040714] select-none shadow-2xl',
          compact ? 'h-[430px] sm:h-[520px]' : 'h-[450px] sm:h-[560px] lg:h-[620px]'
        )}
      >
        <div className="pointer-events-none absolute top-3 left-3 right-3 z-10 flex items-center justify-between gap-2 text-xs">
          <span className="px-2.5 py-1 rounded-[6px] bg-[#050816]/85 backdrop-blur-sm border border-[rgba(100,130,255,0.18)] text-[#A4AEC4]">
            დააჭირე თანავარსკვლავედს ფაქტებისა და მითოლოგიის სანახავად
          </span>
          <span className="px-2.5 py-1 rounded-[6px] bg-[#050816]/85 backdrop-blur-sm border border-[rgba(100,130,255,0.18)] text-[#F5F7FF] font-mono tabular-nums shrink-0">
            {exploredIds.length} / {CONSTELLATIONS.length}
          </span>
        </div>

        <svg
          viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
          preserveAspectRatio="xMidYMid slice"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
          role="img"
          aria-label="ვირტუალური ცის რუკა ინტერაქტიული თანავარსკვლავედებით"
        >
          <defs>
            <radialGradient id="sky-dome-bg" cx="50%" cy="46%" r="65%">
              <stop offset="0%" stopColor="#0C1736" />
              <stop offset="55%" stopColor="#070D21" />
              <stop offset="100%" stopColor="#030611" />
            </radialGradient>

            <linearGradient id="milky-way-band" x1="15%" y1="95%" x2="88%" y2="5%">
              <stop offset="0%" stopColor="#3478F6" stopOpacity="0" />
              <stop offset="35%" stopColor="#4F7DFF" stopOpacity="0.07" />
              <stop offset="55%" stopColor="#8957F5" stopOpacity="0.1" />
              <stop offset="75%" stopColor="#3478F6" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#3478F6" stopOpacity="0" />
            </linearGradient>

            <filter id="star-glow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="2.6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <rect width={VIEW_WIDTH} height={VIEW_HEIGHT} fill="url(#sky-dome-bg)" />

          <g
            transform={`translate(${VIEW_WIDTH / 2 + pan.x}, ${VIEW_HEIGHT / 2 + pan.y}) scale(${zoom}) translate(${-VIEW_WIDTH / 2}, ${-VIEW_HEIGHT / 2})`}
          >
            <path
              d="M 120 620 C 310 470, 560 280, 910 10 L 1000 10 L 1000 170 C 680 390, 440 530, 290 620 Z"
              fill="url(#milky-way-band)"
            />

            {showGrid && (
              <g stroke="rgba(120, 150, 255, 0.1)" strokeWidth={1 / zoom}>
                {[124, 248, 372, 496].map((y) => (
                  <line key={`lat-${y}`} x1={0} y1={y} x2={VIEW_WIDTH} y2={y} strokeDasharray="4 6" />
                ))}
                {[166, 333, 500, 666, 833].map((x) => (
                  <line key={`lon-${x}`} x1={x} y1={0} x2={x} y2={VIEW_HEIGHT} strokeDasharray="4 6" />
                ))}
                <circle
                  cx={500}
                  cy={310}
                  r={240}
                  fill="none"
                  stroke="rgba(120, 150, 255, 0.08)"
                />
              </g>
            )}

            {/* Background Field Stars with subtle ambient twinkle */}
            <g>
              {BACKGROUND_STARS.map((star, idx) => (
                <circle
                  key={idx}
                  cx={star.x}
                  cy={star.y}
                  r={star.r / Math.sqrt(zoom)}
                  fill={star.color}
                  opacity={star.opacity}
                  className={
                    idx % 7 === 0
                      ? 'astro-twinkle-a'
                      : idx % 11 === 0
                      ? 'astro-twinkle-b'
                      : undefined
                  }
                />
              ))}
            </g>

            {/* Interactive Constellations */}
            {visibleConstellations.map((con) => {
              const isSelected = selectedId === con.id;
              const isHovered = hoveredId === con.id;
              const isExplored = exploredIds.includes(con.id);
              const isHighlighted = isSelected || isHovered;

              const xs = con.stars.map((s) => s.x);
              const ys = con.stars.map((s) => s.y);
              const minX = Math.min(...xs) - 24;
              const minY = Math.min(...ys) - 24;
              const maxX = Math.max(...xs) + 24;
              const maxY = Math.max(...ys) + 24;
              const boxW = Math.max(70, maxX - minX);
              const boxH = Math.max(70, maxY - minY);
              const centerX = (minX + maxX) / 2;
              const centerY = (minY + maxY) / 2;
              const ringR = Math.max(boxW, boxH) / 2;

              return (
                <g
                  key={con.id}
                  data-constellation-hit="true"
                  role="button"
                  tabIndex={0}
                  aria-label={`${con.nameKa} (${con.nameLat}) თანავარსკვლავედის გახსნა`}
                  aria-pressed={isSelected}
                  onClick={(e) => {
                    e.stopPropagation();
                    selectConstellation(con);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      selectConstellation(con);
                    }
                  }}
                  onMouseEnter={() => setHoveredId(con.id)}
                  onMouseLeave={() => setHoveredId((prev) => (prev === con.id ? null : prev))}
                  className="cursor-pointer focus:outline-none"
                >
                  <rect
                    x={minX}
                    y={minY}
                    width={boxW}
                    height={boxH}
                    rx={12}
                    fill={
                      isSelected
                        ? 'rgba(52, 120, 246, 0.09)'
                        : isHovered
                        ? 'rgba(137, 87, 245, 0.07)'
                        : 'transparent'
                    }
                    stroke={
                      isSelected
                        ? 'rgba(52, 120, 246, 0.45)'
                        : isHovered
                        ? 'rgba(137, 87, 245, 0.3)'
                        : 'transparent'
                    }
                    strokeWidth={1 / zoom}
                  />

                  {/* Subtle rotating targeting halo around selected constellation */}
                  {isSelected && (
                    <circle
                      cx={centerX}
                      cy={centerY}
                      r={ringR}
                      fill="none"
                      stroke="rgba(96, 165, 250, 0.4)"
                      strokeWidth={1.2 / zoom}
                      strokeDasharray="6 8"
                      style={{ transformOrigin: `${centerX}px ${centerY}px` }}
                      className="astro-orbit-spin"
                    />
                  )}

                  {showLines &&
                    con.lines.map(([fromIdx, toIdx], edgeIdx) => {
                      const a = con.stars[fromIdx];
                      const b = con.stars[toIdx];
                      if (!a || !b) return null;
                      return (
                        <line
                          key={edgeIdx}
                          x1={a.x}
                          y1={a.y}
                          x2={b.x}
                          y2={b.y}
                          stroke={
                            isSelected
                              ? '#60A5FA'
                              : isHovered
                              ? '#A78BFA'
                              : isExplored
                              ? 'rgba(96, 165, 250, 0.55)'
                              : 'rgba(164, 174, 196, 0.4)'
                          }
                          strokeWidth={(isHighlighted ? 2.1 : 1.35) / Math.sqrt(zoom)}
                          strokeLinecap="round"
                        />
                      );
                    })}

                  {con.stars.map((star) => {
                    const radius = getStarRadius(star.magnitude, isHighlighted) / Math.sqrt(zoom);
                    const color = getStarTintColor(star.tint);
                    return (
                      <g key={star.id}>
                        {isHighlighted && (
                          <circle
                            cx={star.x}
                            cy={star.y}
                            r={radius * 2.3}
                            fill={isSelected ? 'rgba(52, 120, 246, 0.28)' : 'rgba(137, 87, 245, 0.25)'}
                          />
                        )}
                        <circle
                          cx={star.x}
                          cy={star.y}
                          r={radius}
                          fill={color}
                          filter={star.magnitude < 2.2 || isHighlighted ? 'url(#star-glow)' : undefined}
                        />
                        {isSelected && star.name && (
                          <text
                            x={star.x + radius + 5}
                            y={star.y + 3}
                            fill="#CFE0FF"
                            fontSize={10 / Math.sqrt(zoom)}
                            fontFamily="'Noto Sans Georgian', sans-serif"
                          >
                            {star.name}
                          </text>
                        )}
                      </g>
                    );
                  })}

                  {showLabels && (
                    <text
                      x={con.labelPos.x}
                      y={con.labelPos.y}
                      fill={
                        isSelected
                          ? '#FFFFFF'
                          : isHovered
                          ? '#CFE0FF'
                          : isExplored
                          ? '#93C5FD'
                          : '#A4AEC4'
                      }
                      fontSize={(isHighlighted ? 14 : 12.5) / Math.sqrt(zoom)}
                      fontWeight={isHighlighted ? 600 : 500}
                      fontFamily="'Noto Sans Georgian', sans-serif"
                    >
                      {con.nameKa}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        </svg>

        {/* Animated Desktop Pop-up Card */}
        <AnimatePresence mode="wait">
          {selectedConstellation && popupPlacement && (
            <motion.div
              key={selectedConstellation.id}
              role="dialog"
              aria-label={`${selectedConstellation.nameKa} · ინფორმაციული ბარათი`}
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              transition={{ duration: 0.22, ease: ASTRO_EASE }}
              className={cn(
                'hidden sm:flex flex-col absolute z-20 w-[340px] md:w-[375px] max-h-[82%] bg-[#0D152B]/96 backdrop-blur-md border border-[rgba(100,130,255,0.34)] rounded-[8px] shadow-2xl overflow-hidden',
                popupPlacement.placeTop ? 'bottom-4' : 'top-14',
                popupPlacement.placeRight ? 'right-4' : 'left-4'
              )}
            >
              <ConstellationPopupContent
                constellation={selectedConstellation}
                closeBtnRef={closeCardBtnRef}
                onClose={() => setSelectedId(null)}
                onPrev={() => handleCycleSelected(-1)}
                onNext={() => handleCycleSelected(1)}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Animated Mobile Pop-up Card */}
      <AnimatePresence mode="wait">
        {selectedConstellation && (
          <motion.div
            key={`mobile-${selectedConstellation.id}`}
            role="dialog"
            aria-label={`${selectedConstellation.nameKa} · ინფორმაციული ბარათი`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.2, ease: ASTRO_EASE }}
            className="sm:hidden astro-surface border-[rgba(100,130,255,0.34)] overflow-hidden"
          >
            <ConstellationPopupContent
              constellation={selectedConstellation}
              closeBtnRef={closeCardBtnRef}
              onClose={() => setSelectedId(null)}
              onPrev={() => handleCycleSelected(-1)}
              onNext={() => handleCycleSelected(1)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quick Constellation Index Strip */}
      <div className="space-y-2">
        <p className="text-xs font-medium text-[#A4AEC4]">
          თანავარსკვლავედების სწრაფი არჩევა
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
          {visibleConstellations.map((con) => {
            const active = selectedId === con.id;
            const explored = exploredIds.includes(con.id);
            return (
              <button
                key={con.id}
                type="button"
                onClick={() => selectConstellation(con)}
                className={cn(
                  'h-10 px-3 rounded-[6px] border text-xs font-medium flex items-center justify-between gap-1.5 transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3478F6]',
                  active
                    ? 'bg-[#3478F6] border-[#3478F6] text-white'
                    : explored
                    ? 'bg-[#0D152B] border-[#3478F6]/45 text-[#F5F7FF] hover:border-[#3478F6]'
                    : 'bg-[#0D152B] border-[rgba(100,130,255,0.18)] text-[#A4AEC4] hover:text-[#F5F7FF]'
                )}
              >
                <span className="truncate">{con.nameKa}</span>
                <span
                  className={cn(
                    'text-[10px] font-mono shrink-0',
                    active ? 'text-white/85' : 'text-[#A4AEC4]'
                  )}
                >
                  {con.abbreviation}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface ConstellationPopupContentProps {
  constellation: ConstellationData;
  closeBtnRef: React.RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

function ConstellationPopupContent({
  constellation,
  closeBtnRef,
  onClose,
  onPrev,
  onNext,
}: ConstellationPopupContentProps) {
  const [tab, setTab] = useState<'facts' | 'mythology'>('facts');

  useEffect(() => {
    setTab('facts');
  }, [constellation.id]);

  return (
    <>
      <div className="px-4 py-3.5 bg-[#0A1022] border-b border-[rgba(100,130,255,0.18)] flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#3478F6] font-medium">
            <span>{constellation.nameLat}</span>
            <span aria-hidden="true" className="text-[#A4AEC4]">·</span>
            <span className="text-[#A4AEC4]">{constellation.seasonLabel}</span>
          </div>
          <h3 className="text-lg font-bold text-[#F5F7FF] truncate">
            {constellation.nameKa}
          </h3>
        </div>
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="ბარათის დახურვა"
          className="w-8 h-8 inline-flex items-center justify-center rounded-[6px] text-[#A4AEC4] hover:text-[#F5F7FF] hover:bg-[#0D152B] shrink-0 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 space-y-3.5 overflow-y-auto">
        <p className="text-xs sm:text-sm text-[#A4AEC4] leading-relaxed">
          {constellation.summary}
        </p>

        <div className="text-xs text-[#F5F7FF] bg-[#0A1022] border border-[rgba(100,130,255,0.16)] rounded-[6px] p-2.5 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#A4AEC4]">უკაშკაშესი ვარსკვლავი</span>
            <span className="font-medium tabular-nums">{constellation.brightestStar}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#A4AEC4]">მანძილი</span>
            <span className="font-medium tabular-nums">{constellation.distanceNote}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1 p-1 rounded-[6px] bg-[#0A1022] border border-[rgba(100,130,255,0.18)]">
          <button
            type="button"
            onClick={() => setTab('facts')}
            className={cn(
              'h-8 rounded-[5px] text-xs font-medium transition-colors cursor-pointer',
              tab === 'facts'
                ? 'bg-[#3478F6] text-white'
                : 'text-[#A4AEC4] hover:text-[#F5F7FF]'
            )}
          >
            ფაქტები
          </button>
          <button
            type="button"
            onClick={() => setTab('mythology')}
            className={cn(
              'h-8 rounded-[5px] text-xs font-medium transition-colors cursor-pointer',
              tab === 'mythology'
                ? 'bg-[#3478F6] text-white'
                : 'text-[#A4AEC4] hover:text-[#F5F7FF]'
            )}
          >
            მითოლოგია
          </button>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: ASTRO_EASE }}
          >
            {tab === 'facts' ? (
              <ul className="space-y-2 text-xs sm:text-sm text-[#F5F7FF] leading-relaxed">
                {constellation.facts.map((fact, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-[#3478F6] font-semibold shrink-0" aria-hidden="true">•</span>
                    <span>{fact}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs sm:text-sm text-[#F5F7FF] leading-relaxed">
                {constellation.mythology}
              </p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="px-4 py-2.5 bg-[#0A1022] border-t border-[rgba(100,130,255,0.18)] flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onPrev}
          className="inline-flex items-center gap-1 h-8 px-2.5 rounded-[6px] text-xs font-medium text-[#A4AEC4] hover:text-[#F5F7FF] hover:bg-[#0D152B] transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>წინა</span>
        </button>
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-1 h-8 px-2.5 rounded-[6px] text-xs font-medium text-[#A4AEC4] hover:text-[#F5F7FF] hover:bg-[#0D152B] transition-colors cursor-pointer"
        >
          <span>შემდეგი</span>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </>
  );
}
