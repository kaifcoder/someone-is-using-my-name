import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.max(1, anisotropy);
  tex.needsUpdate = true;
  return tex;
}

export interface ProceduralTextureSet {
  woodAlbedo: THREE.CanvasTexture;
  woodRoughness: THREE.CanvasTexture;
  woodBump: THREE.CanvasTexture;
  darkWalnutAlbedo: THREE.CanvasTexture;
  plasterAlbedo: THREE.CanvasTexture;
  plasterBump: THREE.CanvasTexture;
  fabricAlbedo: THREE.CanvasTexture;
  fabricBump: THREE.CanvasTexture;
  curtainAlbedo: THREE.CanvasTexture;
  backsplashAlbedo: THREE.CanvasTexture;
  graniteAlbedo: THREE.CanvasTexture;
  carpetAlbedo: THREE.CanvasTexture;
  marbleAlbedo: THREE.CanvasTexture;
  concreteAlbedo: THREE.CanvasTexture;
  citySkyline: THREE.CanvasTexture;
  laptopResignScreen: THREE.CanvasTexture;
  laptopFinalScreen: THREE.CanvasTexture;
  laptopKeyboardTex: THREE.CanvasTexture;
  calendarTex: THREE.CanvasTexture;
  clockTex: THREE.CanvasTexture;
  veridianSignTex: THREE.CanvasTexture;
  artPrintATex: THREE.CanvasTexture;
  artPrintBTex: THREE.CanvasTexture;
  shirtFabricBump: THREE.CanvasTexture;
  skinAlbedo: THREE.CanvasTexture;
  cctvFeedTex: (label: string, accent: string) => THREE.CanvasTexture;
  contactShadowTex: THREE.CanvasTexture;
  aoStripTex: THREE.CanvasTexture;
  rugTex: THREE.CanvasTexture;
  photoOriginalTex: THREE.Texture;
  photoAlteredTex: THREE.Texture;
  dispose: () => void;
}

export function createProceduralTextures(anisotropy: number): ProceduralTextureSet {
  const all: THREE.Texture[] = [];
  const track = <T extends THREE.Texture>(t: T): T => {
    all.push(t);
    return t;
  };

  // Deterministic pseudo-random helper for repeatable rich organic grain
  const hash = (n: number) => {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return s - Math.floor(s);
  };

  // 1. Rich European Walnut Wide-Plank Flooring (albedo + roughness + bump)
  const [wc, wctx] = makeCanvas(512, 512);
  const [wrc, wrctx] = makeCanvas(512, 512);
  const [wbc, wbctx] = makeCanvas(512, 512);
  wctx.fillStyle = '#473322';
  wctx.fillRect(0, 0, 512, 512);
  wrctx.fillStyle = '#8e8e8e';
  wrctx.fillRect(0, 0, 512, 512);
  wbctx.fillStyle = '#808080';
  wbctx.fillRect(0, 0, 512, 512);

  const planks = 8;
  const plankH = 512 / planks;
  for (let i = 0; i < planks; i++) {
    const py = i * plankH;
    const toneShift = 0.82 + hash(i * 19 + 3) * 0.34;
    const r = Math.min(255, Math.floor(116 * toneShift));
    const g = Math.min(255, Math.floor(81 * toneShift));
    const b = Math.min(255, Math.floor(54 * toneShift));
    wctx.fillStyle = `rgb(${r},${g},${b})`;
    wctx.fillRect(0, py + 1.5, 512, plankH - 3);

    const baseRough = Math.floor(108 + hash(i * 23) * 58);
    wrctx.fillStyle = `rgb(${baseRough},${baseRough},${baseRough})`;
    wrctx.fillRect(0, py + 1.5, 512, plankH - 3);

    wbctx.fillStyle = '#b0b0b0';
    wbctx.fillRect(0, py + 2, 512, plankH - 4);

    // Organic longitudinal wood grain streaks
    for (let s = 0; s < 34; s++) {
      const gy = py + 2 + hash(i * 101 + s * 7) * (plankH - 4);
      const thickness = 0.8 + hash(i * 13 + s * 29) * 1.9;
      const dark = s % 3 !== 0;
      wctx.strokeStyle = dark
        ? `rgba(34, 20, 10, ${(0.08 + hash(s * 17 + i) * 0.14).toFixed(2)})`
        : `rgba(218, 174, 128, ${(0.04 + hash(s * 11 + i) * 0.08).toFixed(2)})`;
      wctx.lineWidth = thickness;
      wctx.beginPath();
      const wave = (hash(i * 5 + s) - 0.5) * 6;
      wctx.moveTo(0, gy);
      wctx.bezierCurveTo(170, gy + wave, 340, gy - wave, 512, gy);
      wctx.stroke();

      wbctx.strokeStyle = dark ? 'rgba(90,90,90,0.35)' : 'rgba(220,220,220,0.22)';
      wbctx.lineWidth = thickness * 0.8;
      wbctx.beginPath();
      wbctx.moveTo(0, gy);
      wbctx.bezierCurveTo(170, gy + wave, 340, gy - wave, 512, gy);
      wbctx.stroke();
    }

    // Subtle knot detail on occasional planks
    if (i === 1 || i === 5 || i === 6) {
      const kx = 90 + hash(i * 41) * 320;
      const ky = py + 16 + hash(i * 59) * (plankH - 32);
      const kg = wctx.createRadialGradient(kx, ky, 1, kx, ky, 14);
      kg.addColorStop(0, 'rgba(32,18,9,0.55)');
      kg.addColorStop(0.6, 'rgba(54,32,17,0.2)');
      kg.addColorStop(1, 'rgba(54,32,17,0)');
      wctx.fillStyle = kg;
      wctx.beginPath();
      wctx.ellipse(kx, ky, 16, 7, 0.05, 0, Math.PI * 2);
      wctx.fill();
    }

    // Staggered plank seam & bevel shadows
    const seamX = Math.floor(40 + hash(i * 77 + 12) * 420);
    wctx.fillStyle = 'rgba(22,12,6,0.78)';
    wctx.fillRect(0, py, 512, 2);
    wctx.fillRect(seamX, py, 2, plankH);
    wbctx.fillStyle = '#222222';
    wbctx.fillRect(0, py, 512, 2.5);
    wbctx.fillRect(seamX, py, 2.5, plankH);
    wrctx.fillStyle = '#e0e0e0';
    wrctx.fillRect(0, py, 512, 2);
    wrctx.fillRect(seamX, py, 2, plankH);
  }
  const woodAlbedo = track(finalizeTexture(wc, true, anisotropy, 3, 2.6));
  const woodRoughness = track(finalizeTexture(wrc, false, anisotropy, 3, 2.6));
  const woodBump = track(finalizeTexture(wbc, false, anisotropy, 3, 2.6));

  // 2. Dark furniture walnut grain
  const [dwc, dwctx] = makeCanvas(256, 256);
  dwctx.fillStyle = '#3c291b';
  dwctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 64; i++) {
    const y = i * 4;
    dwctx.fillStyle = i % 2 === 0 ? 'rgba(20,12,6,0.2)' : 'rgba(130,88,52,0.12)';
    dwctx.fillRect(0, y + hash(i) * 2, 256, 1.8);
  }
  const darkWalnutAlbedo = track(finalizeTexture(dwc, true, anisotropy, 2, 2));

  // 3. Neutral warm matte painted drywall + subtle stipple bump
  const [pc, pctx] = makeCanvas(256, 256);
  const [pbc, pbctx] = makeCanvas(256, 256);
  pctx.fillStyle = '#cfc7ba';
  pctx.fillRect(0, 0, 256, 256);
  pbctx.fillStyle = '#808080';
  pbctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3600; i++) {
    const x = hash(i * 3.1) * 256;
    const y = hash(i * 7.3) * 256;
    const dark = i % 2 === 0;
    pctx.fillStyle = dark ? 'rgba(30,24,18,0.028)' : 'rgba(255,250,242,0.032)';
    pctx.fillRect(x, y, 2, 2);
    pbctx.fillStyle = dark ? 'rgba(90,90,90,0.35)' : 'rgba(180,180,180,0.35)';
    pbctx.fillRect(x, y, 2, 2);
  }
  const plasterAlbedo = track(finalizeTexture(pc, true, anisotropy, 3, 1.4));
  const plasterBump = track(finalizeTexture(pbc, false, anisotropy, 3, 1.4));

  // 4. Woven upholstery linen/bouclé (sofa, pillows, headboard)
  const [fc, fctx] = makeCanvas(256, 256);
  const [fbc, fbctx] = makeCanvas(256, 256);
  fctx.fillStyle = '#605a53';
  fctx.fillRect(0, 0, 256, 256);
  fbctx.fillStyle = '#808080';
  fbctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 4) {
    for (let x = 0; x < 256; x += 4) {
      const weave = ((x + y) / 4) % 2 === 0;
      const v = hash(x * 13 + y * 29) * 14 - 7;
      fctx.fillStyle = weave
        ? `rgba(${98 + v},${92 + v},${84 + v},0.9)`
        : `rgba(${80 + v},${75 + v},${69 + v},0.9)`;
      fctx.fillRect(x, y, 3, 3);
      fbctx.fillStyle = weave ? '#b8b8b8' : '#585858';
      fbctx.fillRect(x, y, 3, 3);
    }
  }
  const fabricAlbedo = track(finalizeTexture(fc, true, anisotropy, 4, 4));
  const fabricBump = track(finalizeTexture(fbc, false, anisotropy, 4, 4));

  // 5. Pleated drapery curtain linen
  const [curC, curCtx] = makeCanvas(256, 512);
  const curGrad = curCtx.createLinearGradient(0, 0, 256, 0);
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    curGrad.addColorStop(t, i % 2 === 0 ? '#46413c' : '#6b645c');
  }
  curCtx.fillStyle = curGrad;
  curCtx.fillRect(0, 0, 256, 512);
  for (let y = 0; y < 512; y += 4) {
    curCtx.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)';
    curCtx.fillRect(0, y, 256, 2);
  }
  const curtainAlbedo = track(finalizeTexture(curC, true, anisotropy, 1, 1));

  // 6. Kitchen matte ceramic backsplash tile
  const [bsc, bsctx] = makeCanvas(256, 256);
  bsctx.fillStyle = '#a8a299';
  bsctx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row++) {
    const offset = row % 2 === 0 ? 0 : 32;
    for (let col = -1; col < 5; col++) {
      const shade = 198 + Math.floor(hash(row * 17 + col * 31) * 16);
      bsctx.fillStyle = `rgb(${shade},${shade - 3},${shade - 8})`;
      bsctx.fillRect(col * 64 + offset + 2, row * 32 + 2, 60, 28);
    }
  }
  const backsplashAlbedo = track(finalizeTexture(bsc, true, anisotropy, 2.5, 1));

  // 7. Honed dark granite counter
  const [gc, gctx] = makeCanvas(256, 256);
  gctx.fillStyle = '#25272b';
  gctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2800; i++) {
    const x = hash(i * 19.3) * 256;
    const y = hash(i * 43.1) * 256;
    gctx.fillStyle = i % 3 === 0 ? 'rgba(180,175,165,0.12)' : 'rgba(12,13,15,0.25)';
    gctx.fillRect(x, y, 2, 2);
  }
  const graniteAlbedo = track(finalizeTexture(gc, true, anisotropy, 2, 2));

  // 8. Woven corporate carpet tile (office)
  const [cc, cctx] = makeCanvas(256, 256);
  cctx.fillStyle = '#40454d';
  cctx.fillRect(0, 0, 256, 256);
  for (let tx = 0; tx < 2; tx++) {
    for (let ty = 0; ty < 2; ty++) {
      cctx.fillStyle = (tx + ty) % 2 === 0 ? '#464c56' : '#3d424b';
      cctx.fillRect(tx * 128, ty * 128, 127, 127);
    }
  }
  for (let i = 0; i < 2200; i++) {
    const x = (i * 41) % 256;
    const y = (i * 89) % 256;
    cctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.06)';
    cctx.fillRect(x, y, 2, 1);
  }
  const carpetAlbedo = track(finalizeTexture(cc, true, anisotropy, 6, 4));

  // 9. Polished stone marble (reception)
  const [mc, mctx] = makeCanvas(256, 256);
  mctx.fillStyle = '#c8c6c0';
  mctx.fillRect(0, 0, 256, 256);
  mctx.strokeStyle = 'rgba(110,115,120,0.22)';
  mctx.lineWidth = 2;
  for (let v = 0; v < 6; v++) {
    mctx.beginPath();
    mctx.moveTo(0, v * 45 + 10);
    mctx.bezierCurveTo(80, v * 45 + 32, 160, v * 45 - 8, 256, v * 45 + 22);
    mctx.stroke();
  }
  mctx.strokeStyle = 'rgba(90,94,100,0.3)';
  mctx.lineWidth = 1.5;
  mctx.strokeRect(1, 1, 126, 126);
  mctx.strokeRect(128, 1, 126, 126);
  mctx.strokeRect(1, 128, 126, 126);
  mctx.strokeRect(128, 128, 126, 126);
  const marbleAlbedo = track(finalizeTexture(mc, true, anisotropy, 3, 2));

  // 10. Dark concrete tile (security room)
  const [conc, conctx] = makeCanvas(256, 256);
  conctx.fillStyle = '#252930';
  conctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3000; i++) {
    const x = (i * 59) % 256;
    const y = (i * 113) % 256;
    conctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.08)';
    conctx.fillRect(x, y, 2, 2);
  }
  conctx.strokeStyle = 'rgba(10,12,16,0.55)';
  conctx.strokeRect(0, 0, 128, 128);
  conctx.strokeRect(128, 128, 128, 128);
  const concreteAlbedo = track(finalizeTexture(conc, true, anisotropy, 3, 3));

  // 11. Metropolitan night city skyline panorama (evening dusk indigo + warm sodium horizon)
  const [sc, sctx] = makeCanvas(1024, 512);
  const skyGrad = sctx.createLinearGradient(0, 0, 0, 512);
  skyGrad.addColorStop(0, '#0a1220');
  skyGrad.addColorStop(0.5, '#18263b');
  skyGrad.addColorStop(0.78, '#30394a');
  skyGrad.addColorStop(0.92, '#493c37');
  skyGrad.addColorStop(1, '#1e1b1d');
  sctx.fillStyle = skyGrad;
  sctx.fillRect(0, 0, 1024, 512);

  const glow = sctx.createRadialGradient(512, 415, 25, 512, 415, 520);
  glow.addColorStop(0, 'rgba(222, 160, 102, 0.28)');
  glow.addColorStop(1, 'rgba(10, 16, 27, 0)');
  sctx.fillStyle = glow;
  sctx.fillRect(0, 0, 1024, 512);

  const towers = [
    { x: 12, w: 72, h: 255, c: '#0f1622' },
    { x: 90, w: 58, h: 325, c: '#111926' },
    { x: 158, w: 92, h: 215, c: '#101723' },
    { x: 258, w: 74, h: 375, c: '#0c121d' },
    { x: 342, w: 98, h: 295, c: '#121a28' },
    { x: 448, w: 66, h: 405, c: '#0d131f' },
    { x: 524, w: 112, h: 270, c: '#101825' },
    { x: 646, w: 78, h: 350, c: '#0e141f' },
    { x: 734, w: 86, h: 285, c: '#131b29' },
    { x: 830, w: 72, h: 360, c: '#0b1019' },
    { x: 912, w: 102, h: 248, c: '#111824' },
  ];
  towers.forEach((t, idx) => {
    const top = 512 - t.h;
    sctx.fillStyle = t.c;
    sctx.fillRect(t.x, top, t.w, t.h);
    if (idx % 3 === 1) {
      sctx.fillStyle = 'rgba(218, 86, 74, 0.8)';
      sctx.fillRect(t.x + t.w / 2 - 2, top - 4, 4, 4);
    }
    const cols = Math.floor((t.w - 14) / 9);
    const rows = Math.floor((t.h - 24) / 13);
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const seed = hash(idx * 97 + r * 31 + col * 17);
        if (seed < 0.38) {
          const warm = seed < 0.28;
          const alpha = 0.24 + hash(idx * 13 + r + col) * 0.56;
          sctx.fillStyle = warm
            ? `rgba(246, 200, 134, ${alpha.toFixed(2)})`
            : `rgba(154, 194, 228, ${(alpha * 0.78).toFixed(2)})`;
          sctx.fillRect(t.x + 8 + col * 9, top + 12 + r * 13, 4.5, 6.5);
        }
      }
    }
  });
  const citySkyline = track(finalizeTexture(sc, true, anisotropy, 1, 1));
  citySkyline.wrapS = THREE.ClampToEdgeWrapping;
  citySkyline.wrapT = THREE.ClampToEdgeWrapping;

  // 12. Laptop screens & keyboard deck
  const [lc, lctx] = makeCanvas(512, 320);
  lctx.fillStyle = '#12151b';
  lctx.fillRect(0, 0, 512, 320);
  lctx.fillStyle = '#1b1f27';
  lctx.fillRect(0, 0, 512, 34);
  lctx.fillStyle = '#c98a4b';
  lctx.fillRect(14, 12, 8, 8);
  lctx.fillStyle = '#d7d3cb';
  lctx.font = 'bold 14px sans-serif';
  lctx.fillText('VERIDIAN MAIL · INBOX (1)', 32, 22);
  lctx.fillStyle = '#1e222b';
  lctx.fillRect(22, 52, 468, 240);
  lctx.fillStyle = '#e5a463';
  lctx.font = 'bold 13px sans-serif';
  lctx.fillText('AUTOMATED HR NOTICE', 40, 86);
  lctx.fillStyle = '#f2efe8';
  lctx.font = 'bold 20px sans-serif';
  lctx.fillText('Your resignation has been', 40, 122);
  lctx.fillText('successfully processed.', 40, 148);
  lctx.fillStyle = '#9ca2ad';
  lctx.font = '13px monospace';
  lctx.fillText('REF-HR-4089 · EMP-VS-20419', 40, 186);
  lctx.fillText('Approved by: Vikram Deshmukh', 40, 210);
  lctx.fillText('Effective Date: October 15', 40, 234);
  const laptopResignScreen = track(finalizeTexture(lc, true, anisotropy));
  laptopResignScreen.wrapS = THREE.ClampToEdgeWrapping;
  laptopResignScreen.wrapT = THREE.ClampToEdgeWrapping;

  const [lfc, lfctx] = makeCanvas(512, 320);
  lfctx.fillStyle = '#0c0f15';
  lfctx.fillRect(0, 0, 512, 320);
  lfctx.fillStyle = '#191d26';
  lfctx.fillRect(0, 0, 512, 34);
  lfctx.fillStyle = '#b44c4c';
  lfctx.fillRect(14, 12, 8, 8);
  lfctx.fillStyle = '#e6e1d8';
  lfctx.font = 'bold 14px sans-serif';
  lfctx.fillText('NEW MESSAGE · OCT 15 (TOMORROW)', 32, 22);
  lfctx.fillStyle = '#171b24';
  lfctx.fillRect(22, 52, 468, 240);
  lfctx.fillStyle = '#cf6363';
  lfctx.font = 'bold 14px sans-serif';
  lfctx.fillText('SUBJECT: HANDOVER COMPLETED', 40, 92);
  lfctx.fillStyle = '#f1ede6';
  lfctx.font = '16px sans-serif';
  lfctx.fillText('Attachment: B4_Conference_Signoff.jpg', 40, 134);
  lfctx.fillStyle = '#8b95a5';
  lfctx.font = '13px monospace';
  lfctx.fillText('EXIF DATE: 15 OCT · 18:08', 40, 168);
  lfctx.fillText('Open laptop to inspect attachment.', 40, 212);
  const laptopFinalScreen = track(finalizeTexture(lfc, true, anisotropy));
  laptopFinalScreen.wrapS = THREE.ClampToEdgeWrapping;
  laptopFinalScreen.wrapT = THREE.ClampToEdgeWrapping;

  const [kbc, kbctx] = makeCanvas(256, 160);
  kbctx.fillStyle = '#24272d';
  kbctx.fillRect(0, 0, 256, 160);
  kbctx.fillStyle = '#15171b';
  kbctx.fillRect(16, 14, 224, 82);
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 13; c++) {
      kbctx.fillStyle = '#2c3038';
      kbctx.fillRect(20 + c * 16.6, 18 + r * 15, 13.5, 12);
    }
  }
  kbctx.fillStyle = '#1c1f24';
  kbctx.fillRect(82, 108, 92, 40);
  const laptopKeyboardTex = track(finalizeTexture(kbc, true, anisotropy));
  laptopKeyboardTex.wrapS = THREE.ClampToEdgeWrapping;
  laptopKeyboardTex.wrapT = THREE.ClampToEdgeWrapping;

  // 13. Wall calendar
  const [calC, calCtx] = makeCanvas(256, 320);
  calCtx.fillStyle = '#eae5dc';
  calCtx.fillRect(0, 0, 256, 320);
  calCtx.fillStyle = '#252931';
  calCtx.fillRect(0, 0, 256, 56);
  calCtx.fillStyle = '#eae5dc';
  calCtx.font = 'bold 24px sans-serif';
  calCtx.fillText('OCTOBER', 22, 38);
  calCtx.strokeStyle = '#c8c2b7';
  calCtx.lineWidth = 1;
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 7; c++) {
      const x = 14 + c * 32;
      const y = 74 + r * 44;
      calCtx.strokeRect(x, y, 32, 44);
      const day = r * 7 + c + 1;
      if (day <= 31) {
        calCtx.fillStyle = '#2e3138';
        calCtx.font = '12px monospace';
        calCtx.fillText(String(day), x + 4, y + 14);
        if (day === 13) {
          calCtx.strokeStyle = '#9e4343';
          calCtx.lineWidth = 2;
          calCtx.beginPath();
          calCtx.arc(x + 16, y + 22, 13, 0, Math.PI * 2);
          calCtx.stroke();
          calCtx.strokeStyle = '#c8c2b7';
          calCtx.lineWidth = 1;
        }
      }
    }
  }
  calCtx.fillStyle = '#314c70';
  calCtx.font = 'italic 12px serif';
  calCtx.fillText('13: Final Sync B4 · 17:30', 22, 304);
  const calendarTex = track(finalizeTexture(calC, true, anisotropy));
  calendarTex.wrapS = THREE.ClampToEdgeWrapping;
  calendarTex.wrapT = THREE.ClampToEdgeWrapping;

  // 14. Minimalist wall clock (21:14)
  const [clc, clctx] = makeCanvas(256, 256);
  clctx.fillStyle = '#e5dfd4';
  clctx.beginPath();
  clctx.arc(128, 128, 120, 0, Math.PI * 2);
  clctx.fill();
  clctx.strokeStyle = '#25262a';
  clctx.lineWidth = 8;
  clctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    clctx.beginPath();
    clctx.moveTo(128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92);
    clctx.lineTo(128 + Math.cos(a) * 106, 128 + Math.sin(a) * 106);
    clctx.lineWidth = i % 3 === 0 ? 4 : 2;
    clctx.stroke();
  }
  clctx.strokeStyle = '#1d1e22';
  clctx.lineWidth = 6;
  clctx.beginPath();
  clctx.moveTo(128, 128);
  clctx.lineTo(128 - 54, 128 - 10);
  clctx.stroke();
  clctx.lineWidth = 4;
  clctx.beginPath();
  clctx.moveTo(128, 128);
  clctx.lineTo(128 + 80, 128 - 12);
  clctx.stroke();
  clctx.strokeStyle = '#b47c3e';
  clctx.lineWidth = 2;
  clctx.beginPath();
  clctx.moveTo(128, 128);
  clctx.lineTo(128 - 16, 128 + 76);
  clctx.stroke();
  const clockTex = track(finalizeTexture(clc, true, anisotropy));
  clockTex.wrapS = THREE.ClampToEdgeWrapping;
  clockTex.wrapT = THREE.ClampToEdgeWrapping;

  // 15. Veridian Systems office sign
  const [vsC, vsCtx] = makeCanvas(512, 128);
  vsCtx.fillStyle = '#1f232b';
  vsCtx.fillRect(0, 0, 512, 128);
  vsCtx.fillStyle = '#c8cfd8';
  vsCtx.font = '600 40px sans-serif';
  vsCtx.fillText('VERIDIAN', 110, 68);
  vsCtx.fillStyle = '#7e8999';
  vsCtx.font = '500 18px monospace';
  vsCtx.fillText('DISTRIBUTED SYSTEMS · 4F', 112, 98);
  vsCtx.strokeStyle = '#6d8ca8';
  vsCtx.lineWidth = 4;
  vsCtx.strokeRect(42, 34, 44, 58);
  const veridianSignTex = track(finalizeTexture(vsC, true, anisotropy));
  veridianSignTex.wrapS = THREE.ClampToEdgeWrapping;
  veridianSignTex.wrapT = THREE.ClampToEdgeWrapping;

  // 16. Minimalist framed architectural wall art prints
  const makeArtPrint = (variant: number) => {
    const [ac, actx] = makeCanvas(256, 320);
    actx.fillStyle = '#e5e0d6';
    actx.fillRect(0, 0, 256, 320);
    actx.fillStyle = variant === 0 ? '#262930' : '#4a453f';
    if (variant === 0) {
      actx.fillRect(36, 44, 184, 232);
      actx.fillStyle = '#7c766d';
      actx.fillRect(62, 112, 132, 164);
      actx.fillStyle = '#d8d0c3';
      actx.beginPath();
      actx.arc(128, 140, 44, 0, Math.PI * 2);
      actx.fill();
    } else {
      actx.fillRect(42, 48, 80, 224);
      actx.fillStyle = '#8b6e52';
      actx.fillRect(136, 86, 78, 186);
      actx.fillStyle = '#23272e';
      actx.fillRect(72, 200, 142, 18);
    }
    const t = track(finalizeTexture(ac, true, anisotropy));
    t.wrapS = THREE.ClampToEdgeWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  };
  const artPrintATex = makeArtPrint(0);
  const artPrintBTex = makeArtPrint(1);

  // 17. Clothing fabric micro-bump & subtle warm skin tone variation
  const [shC, shCtx] = makeCanvas(128, 128);
  shCtx.fillStyle = '#808080';
  shCtx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 2) {
    for (let x = 0; x < 128; x += 2) {
      const twill = ((x + y) % 4 === 0) ? 165 : 108;
      shCtx.fillStyle = `rgb(${twill},${twill},${twill})`;
      shCtx.fillRect(x, y, 2, 2);
    }
  }
  const shirtFabricBump = track(finalizeTexture(shC, false, anisotropy, 4, 4));

  const [skC, skCtx] = makeCanvas(128, 128);
  skCtx.fillStyle = '#b98562';
  skCtx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 600; i++) {
    skCtx.fillStyle = i % 2 === 0 ? 'rgba(130,72,48,0.06)' : 'rgba(235,190,152,0.05)';
    skCtx.fillRect(hash(i * 5) * 128, hash(i * 11) * 128, 4, 4);
  }
  const skinAlbedo = track(finalizeTexture(skC, true, anisotropy, 1, 1));

  // 18. Soft woven living room rug (layered contemporary pattern)
  const [rugC, rugCtx] = makeCanvas(512, 512);
  rugCtx.fillStyle = '#736c63';
  rugCtx.fillRect(0, 0, 512, 512);
  rugCtx.strokeStyle = '#534d46';
  rugCtx.lineWidth = 14;
  rugCtx.strokeRect(26, 26, 460, 460);
  rugCtx.strokeStyle = '#928a7f';
  rugCtx.lineWidth = 3;
  rugCtx.strokeRect(52, 52, 408, 408);
  for (let y = 78; y < 434; y += 36) {
    rugCtx.strokeStyle = 'rgba(56,50,44,0.28)';
    rugCtx.lineWidth = 2;
    rugCtx.beginPath();
    rugCtx.moveTo(64, y);
    rugCtx.lineTo(448, y);
    rugCtx.stroke();
  }
  for (let i = 0; i < 4000; i++) {
    rugCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.05)';
    rugCtx.fillRect(hash(i * 3.7) * 512, hash(i * 8.9) * 512, 3, 1.5);
  }
  const rugTex = track(finalizeTexture(rugC, true, anisotropy, 1, 1));

  // 19. Soft radial contact shadow decal & linear wall-floor AO strip
  const [csC, csCtx] = makeCanvas(128, 128);
  const csGrad = csCtx.createRadialGradient(64, 64, 8, 64, 64, 60);
  csGrad.addColorStop(0, 'rgba(0,0,0,0.58)');
  csGrad.addColorStop(0.55, 'rgba(0,0,0,0.25)');
  csGrad.addColorStop(1, 'rgba(0,0,0,0)');
  csCtx.fillStyle = csGrad;
  csCtx.fillRect(0, 0, 128, 128);
  const contactShadowTex = track(finalizeTexture(csC, true, anisotropy));
  contactShadowTex.wrapS = THREE.ClampToEdgeWrapping;
  contactShadowTex.wrapT = THREE.ClampToEdgeWrapping;

  const [aoC, aoCtx] = makeCanvas(64, 64);
  const aoGrad = aoCtx.createLinearGradient(0, 0, 0, 64);
  aoGrad.addColorStop(0, 'rgba(0,0,0,0.34)');
  aoGrad.addColorStop(1, 'rgba(0,0,0,0)');
  aoCtx.fillStyle = aoGrad;
  aoCtx.fillRect(0, 0, 64, 64);
  const aoStripTex = track(finalizeTexture(aoC, true, anisotropy));
  aoStripTex.wrapS = THREE.ClampToEdgeWrapping;
  aoStripTex.wrapT = THREE.ClampToEdgeWrapping;

  // Real generated photo textures for the 3D desk frame (graceful load)
  const loader = new THREE.TextureLoader();
  const photoOriginalTex = track(
    loader.load('/src/assets/images/family_photo_original_1798464980011.jpg')
  );
  photoOriginalTex.colorSpace = THREE.SRGBColorSpace;
  photoOriginalTex.anisotropy = Math.max(1, anisotropy);

  const photoAlteredTex = track(
    loader.load('/src/assets/images/family_photo_altered_1798464979143.jpg')
  );
  photoAlteredTex.colorSpace = THREE.SRGBColorSpace;
  photoAlteredTex.anisotropy = Math.max(1, anisotropy);

  const cctvFeedTex = (label: string, accent: string) => {
    const [c, ctx] = makeCanvas(256, 160);
    ctx.fillStyle = '#0d1518';
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = '#182428';
    ctx.fillRect(28, 30, 200, 100);
    ctx.fillStyle = '#25353a';
    ctx.fillRect(88, 42, 80, 88);
    for (let y = 0; y < 160; y += 3) {
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(0, y, 256, 1);
    }
    ctx.fillStyle = '#0a0f11';
    ctx.beginPath();
    ctx.arc(128, 68, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(116, 79, 24, 38);
    ctx.fillStyle = accent;
    ctx.font = 'bold 11px monospace';
    ctx.fillText(label, 12, 20);
    ctx.fillStyle = '#a4c4c8';
    ctx.font = '10px monospace';
    ctx.fillText('OCT 13 · 23:14:08', 12, 148);
    return track(finalizeTexture(c, true, anisotropy));
  };

  return {
    woodAlbedo,
    woodRoughness,
    woodBump,
    darkWalnutAlbedo,
    plasterAlbedo,
    plasterBump,
    fabricAlbedo,
    fabricBump,
    curtainAlbedo,
    backsplashAlbedo,
    graniteAlbedo,
    carpetAlbedo,
    marbleAlbedo,
    concreteAlbedo,
    citySkyline,
    laptopResignScreen,
    laptopFinalScreen,
    laptopKeyboardTex,
    calendarTex,
    clockTex,
    veridianSignTex,
    artPrintATex,
    artPrintBTex,
    shirtFabricBump,
    skinAlbedo,
    cctvFeedTex,
    contactShadowTex,
    aoStripTex,
    rugTex,
    photoOriginalTex,
    photoAlteredTex,
    dispose: () => {
      all.forEach((t) => t.dispose());
    },
  };
}
