import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, X } from 'lucide-react';
import { useGameStore } from '../game/store';
import { audioManager } from '../game/audioManager';

const CAMERAS = [
  { id: 'CAM-01', name: 'Lobby Turnstile B', timeBase: '23:14:08', note: 'Badge #VS-20419 swiped · Access Approved' },
  { id: 'CAM-02', name: '4F Engineering Corridor', timeBase: '23:16:40', note: 'Subject pauses directly beneath lens' },
  { id: 'CAM-03', name: 'Workstation Bay (4B-12)', timeBase: '23:19:12', note: 'Terminal unlocked with Arin Mehra profile' },
  { id: 'CAM-04', name: 'West Elevator Bank', timeBase: '01:08:22', note: 'Solo exit · No building guest logged' },
] as const;

export const CCTVInterface: React.FC = () => {
  const mode = useGameStore((s) => s.mode);
  const completeCCTVSequence = useGameStore((s) => s.completeCCTVSequence);
  const closeOverlayToPlay = useGameStore((s) => s.closeOverlayToPlay);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [camIndex, setCamIndex] = useState(1); // Start on CAM-02 Corridor
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0); // 0 to 100
  const [watchedAllKey, setWatchedAllKey] = useState(false);

  useEffect(() => {
    if (mode !== 'cctv') return;
    let raf = 0;
    let last = performance.now();

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      if (playing) {
        setProgress((prev) => {
          const next = prev + dt * 9.5;
          if (next >= 82 && !watchedAllKey) {
            setWatchedAllKey(true);
          }
          return next >= 100 ? 0 : next;
        });
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          renderCCTVFrame(ctx, canvas.width, canvas.height, camIndex, progress, now * 0.001);
        }
      }
      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [mode, camIndex, playing, progress, watchedAllKey]);

  if (mode !== 'cctv') return null;
  const activeCam = CAMERAS[camIndex];

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#050608]/92 p-5 md:p-10">
      <div className="w-full max-w-5xl bg-[#0e1115] border border-[#eae6df]/18 rounded-sm shadow-2xl overflow-hidden flex flex-col">
        {/* Console header */}
        <div className="flex items-center justify-between px-6 py-3.5 border-b border-[#eae6df]/10 bg-[#0b0d10]">
          <div className="flex items-center gap-3 text-xs font-mono-tabular">
            <span className="text-[#eae6df] font-semibold">VERIDIAN SECURITY ARCHIVE · CONSOLE 02</span>
            <span aria-hidden="true" className="text-[#5c5f66]">·</span>
            <span className="text-[#d98585]">FLAGGED BADGE #VS-20419</span>
          </div>
          <button
            onClick={closeOverlayToPlay}
            className="p-1 text-[#a49f96] hover:text-[#eae6df] transition-colors cursor-pointer"
            aria-label="Close CCTV console"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Camera selector strip */}
        <div className="flex items-center gap-2 px-6 py-2.5 border-b border-[#eae6df]/8 bg-[#0f1217]">
          {CAMERAS.map((cam, i) => (
            <button
              key={cam.id}
              onClick={() => {
                audioManager.playCctvSwitch();
                setCamIndex(i);
                setProgress(12);
              }}
              className={`px-3 py-1.5 text-xs font-mono-tabular rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                camIndex === i
                  ? 'bg-[#22303c] text-[#eae6df] border border-[#6d8ca8]/60'
                  : 'text-[#8e959f] border border-transparent hover:text-[#eae6df]'
              }`}
            >
              {cam.id} · {cam.name}
            </button>
          ))}
        </div>

        {/* Feed viewport */}
        <div className="relative bg-[#07090b] flex items-center justify-center">
          <canvas
            ref={canvasRef}
            width={960}
            height={440}
            className="w-full max-h-[50vh] object-contain"
          />
          <div className="absolute top-4 left-5 text-xs font-mono-tabular text-[#c8dce2]">
            {activeCam.id} · {activeCam.name}
          </div>
          <div className="absolute top-4 right-5 text-xs font-mono-tabular text-[#e0b06f]">
            OCT 13 · {activeCam.timeBase}
          </div>
          <div className="absolute bottom-4 left-5 text-xs font-mono-tabular text-[#a9bbc4]">
            {activeCam.note}
          </div>
        </div>

        {/* Timeline scrubber & confirm */}
        <div className="px-6 py-4 bg-[#0d1014] border-t border-[#eae6df]/10 flex flex-col gap-3">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setPlaying((p) => !p)}
              className="p-2 bg-[#1b212a] border border-[#eae6df]/15 rounded-sm text-[#eae6df] hover:border-[#c98a4b] cursor-pointer"
              aria-label={playing ? 'Pause footage' : 'Play footage'}
            >
              {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <input
              type="range"
              min={0}
              max={100}
              value={progress}
              onChange={(e) => setProgress(Number(e.target.value))}
              className="flex-1 accent-[#c98a4b] cursor-pointer"
              aria-label="Scrub CCTV footage"
            />
            <span className="font-mono-tabular text-xs text-[#9da4ad] w-12 text-right">
              {Math.round(progress)}%
            </span>
          </div>

          <div className="flex items-center justify-between pt-2">
            <div className="text-xs text-[#9da4ad]">
              Match confidence: <span className="font-mono-tabular text-[#eae6df]">98.4%</span> · Height, gait, and charcoal overshirt match Arin Mehra.
            </div>
            <button
              onClick={completeCCTVSequence}
              className="px-5 py-2 bg-[#c98a4b] text-[#0d0e11] text-xs font-semibold rounded-sm hover:bg-[#d89a5d] transition-colors cursor-pointer whitespace-nowrap"
            >
              Log Recording & Return Home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

function renderCCTVFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  camIndex: number,
  progress: number,
  time: number
) {
  // Base monochrome cool slate security grade
  ctx.fillStyle = '#0d1316';
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural corridor perspective lines
  ctx.strokeStyle = '#1f2e34';
  ctx.lineWidth = 2;
  ctx.fillStyle = '#151e22';
  ctx.fillRect(0, 0, w, h * 0.62);

  // Ceiling light strips receding into perspective
  const cx = w * (camIndex === 2 ? 0.56 : 0.48);
  const horizonY = h * 0.42;
  for (let i = 0; i < 4; i++) {
    const t = (i + 1) / 4;
    const lw = 340 * (1 - t * 0.68);
    const ly = 24 + t * (horizonY - 40);
    ctx.fillStyle = `rgba(176, 210, 214, ${(0.28 - t * 0.14).toFixed(2)})`;
    ctx.fillRect(cx - lw / 2, ly, lw, 6);
  }

  // Perspective floor edges
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(cx - 120, horizonY + 30);
  ctx.lineTo(cx + 120, horizonY + 30);
  ctx.lineTo(w, h);
  ctx.fillStyle = '#182125';
  ctx.fill();
  ctx.stroke();

  // Office walls / doorways
  ctx.strokeStyle = '#2a3b42';
  ctx.strokeRect(cx - 120, horizonY - 90, 240, 120);
  ctx.fillStyle = '#0f1619';
  ctx.fillRect(cx - 50, horizonY - 62, 100, 92);

  // Animated silhouette figure (Arin's doppelgänger)
  const p = progress / 100;
  let fx = cx;
  let fy = h * 0.55;
  let scale = 0.72;
  let lookingUp = false;

  if (camIndex === 0) {
    fx = w * (0.28 + p * 0.44);
    fy = h * 0.58;
    scale = 0.92;
  } else if (camIndex === 1) {
    // Walks closer along the corridor, pauses and looks straight into Camera 02!
    const walk = Math.min(1, p * 1.45);
    fx = cx + (walk - 0.5) * 40;
    fy = horizonY + 40 + walk * 135;
    scale = 0.55 + walk * 0.9;
    lookingUp = p > 0.62;
  } else if (camIndex === 2) {
    fx = w * 0.54;
    fy = h * 0.62;
    scale = 1.05;
  } else {
    fx = cx;
    fy = horizonY + 95 - p * 40;
    scale = 0.95 - p * 0.25;
  }

  const stride = lookingUp ? 0 : Math.sin(time * 6.5) * 8 * scale;

  ctx.save();
  ctx.translate(fx, fy);
  ctx.scale(scale, scale);

  // Contact shadow
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.beginPath();
  ctx.ellipse(0, 74, 32, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs
  ctx.fillStyle = '#12191c';
  ctx.fillRect(-14, 18, 11, 56 + stride * 0.5);
  ctx.fillRect(3, 18, 11, 56 - stride * 0.5);

  // Charcoal overshirt torso
  ctx.fillStyle = '#1d272b';
  ctx.fillRect(-22, -38, 44, 60);
  // Subtle collar highlight
  ctx.fillStyle = '#3c4d54';
  ctx.fillRect(-8, -38, 16, 10);

  // Head
  ctx.fillStyle = '#253136';
  ctx.beginPath();
  ctx.ellipse(0, -56, 13, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  // When looking straight up at Camera 02, show haunting pale face glint
  if (lookingUp) {
    ctx.fillStyle = 'rgba(182, 206, 212, 0.72)';
    ctx.beginPath();
    ctx.ellipse(0, -55, 8.5, 10.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0c1114';
    ctx.fillRect(-5, -58, 3, 2);
    ctx.fillRect(2, -58, 3, 2);
  }
  ctx.restore();

  // Subtle tracking bounding box on CAM-02
  if (camIndex === 1) {
    ctx.strokeStyle = lookingUp ? 'rgba(218, 120, 120, 0.72)' : 'rgba(148, 204, 212, 0.48)';
    ctx.lineWidth = 1.5;
    const bw = 74 * scale;
    const bh = 160 * scale;
    ctx.strokeRect(fx - bw / 2, fy - bh * 0.48, bw, bh);
    ctx.fillStyle = lookingUp ? '#df8a8a' : '#9cc8d0';
    ctx.font = '11px monospace';
    ctx.fillText(lookingUp ? 'MATCH 98.4% · GAZE DETECTED' : 'TRACKING: VS-20419', fx - bw / 2, fy - bh * 0.48 - 7);
  }

  // CRT scanlines
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  for (let y = 0; y < h; y += 3) {
    ctx.fillRect(0, y, w, 1);
  }

  // Subtle static noise specks
  for (let i = 0; i < 65; i++) {
    const nx = ((Math.sin(i * 12.9898 + time * 47) * 43758.5453) % 1 + 1) % 1;
    const ny = ((Math.sin(i * 78.233 + time * 31) * 23421.631) % 1 + 1) % 1;
    ctx.fillStyle = 'rgba(200, 224, 230, 0.08)';
    ctx.fillRect(nx * w, ny * h, 2, 2);
  }
}
