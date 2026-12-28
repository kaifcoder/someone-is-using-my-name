import * as THREE from 'three';
import { LocationId, NPCId } from './types';
import { ProceduralTextureSet } from './proceduralTextures';
import {
  ArticulatedCharacter,
  buildCharacter,
  GUARD_PALETTE,
  MAYA_PALETTE,
  RHEA_PALETTE,
  VIKRAM_PALETTE,
} from './characterBuilder';

export interface AABB {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface WorldInteractable {
  id: string;
  label: string;
  actionVerb: string;
  position: THREE.Vector3;
  radius: number;
  isNpc?: boolean;
  markerMesh?: THREE.Mesh;
}

export interface BuiltLocation {
  group: THREE.Group;
  bounds: AABB;
  colliders: AABB[];
  interactables: WorldInteractable[];
  npcs: Partial<Record<NPCId, ArticulatedCharacter>>;
  backgroundColor: number;
  fogColor: number;
  fogNear: number;
  fogFar: number;
  applyAnomaly?: (active: boolean) => void;
}

function addBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  castShadow = true,
  receiveShadow = true
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y + h / 2, z); // grounded bottom-center at y
  m.castShadow = castShadow;
  m.receiveShadow = receiveShadow;
  parent.add(m);
  return m;
}

function addInteractBeacon(parent: THREE.Object3D, x: number, y: number, z: number, color = 0xd9a162): THREE.Mesh {
  const beacon = new THREE.Mesh(
    new THREE.RingGeometry(0.05, 0.075, 24),
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.6,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  beacon.position.set(x, y, z);
  beacon.rotation.x = -Math.PI / 2;
  parent.add(beacon);
  return beacon;
}

function addAOStrip(
  parent: THREE.Object3D,
  w: number,
  d: number,
  x: number,
  z: number,
  rotY: number,
  aoTex: THREE.Texture
) {
  const strip = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshBasicMaterial({
      map: aoTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.52,
    })
  );
  strip.rotation.x = -Math.PI / 2;
  strip.rotation.z = rotY;
  strip.position.set(x, 0.008, z);
  parent.add(strip);
}

function addContactRect(
  parent: THREE.Object3D,
  w: number,
  d: number,
  x: number,
  z: number,
  tex: THREE.Texture,
  opacity = 0.44
) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
      opacity,
    })
  );
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, 0.009, z);
  parent.add(m);
}

function addSwitchPlate(parent: THREE.Object3D, x: number, y: number, z: number, rotY: number, isOutlet = false) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  const plateMat = new THREE.MeshStandardMaterial({ color: 0xe3dfd7, roughness: 0.42, metalness: 0.04 });
  const plate = new THREE.Mesh(new THREE.BoxGeometry(isOutlet ? 0.085 : 0.09, isOutlet ? 0.12 : 0.115, 0.014), plateMat);
  g.add(plate);
  const innerMat = new THREE.MeshStandardMaterial({ color: isOutlet ? 0x2c2e33 : 0xd0cbc2, roughness: 0.5 });
  if (isOutlet) {
    [-0.025, 0.025].forEach((oy) => {
      const sock = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.024, 0.018), innerMat);
      sock.position.set(0, oy, 0.002);
      g.add(sock);
    });
  } else {
    [-0.018, 0.018].forEach((ox) => {
      const toggle = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.046, 0.022), innerMat);
      toggle.position.set(ox, 0, 0.004);
      toggle.rotation.x = ox < 0 ? 0.12 : -0.1;
      g.add(toggle);
    });
  }
  parent.add(g);
}

function addPleatedCurtain(
  parent: THREE.Object3D,
  x: number,
  width: number,
  z: number,
  curtainMat: THREE.Material
) {
  const folds = 6;
  const foldW = width / folds;
  for (let i = 0; i < folds; i++) {
    const fx = x - width / 2 + foldW * (i + 0.5);
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(foldW * 0.52, foldW * 0.58, 2.86, 12), curtainMat);
    cyl.position.set(fx, 1.43, z + (i % 2 === 0 ? 0.035 : -0.02));
    cyl.scale.set(1.0, 1.0, 0.65);
    cyl.castShadow = true;
    cyl.receiveShadow = true;
    parent.add(cyl);
  }
}

export function buildAllLocations(textures: ProceduralTextureSet): Record<LocationId, BuiltLocation> {
  return {
    apartment: buildApartment(textures),
    office: buildOffice(textures),
    security: buildSecurityRoom(textures),
  };
}

/* -------------------------------------------------------------------------- */
/* ENVIRONMENT A: ARIN'S MODERN METROPOLITAN APARTMENT (CINEMATIC UPGRADE)    */
/* -------------------------------------------------------------------------- */
function buildApartment(textures: ProceduralTextureSet): BuiltLocation {
  const group = new THREE.Group();
  const colliders: AABB[] = [];
  const interactables: WorldInteractable[] = [];
  const pushBox = (cx: number, cz: number, w: number, d: number) => {
    colliders.push({ minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2 });
  };

  // Rich Physically Based Materials
  const floorMat = new THREE.MeshStandardMaterial({
    map: textures.woodAlbedo,
    roughnessMap: textures.woodRoughness,
    bumpMap: textures.woodBump,
    bumpScale: 0.012,
    roughness: 0.52,
    metalness: 0.04,
  });
  const wallMat = new THREE.MeshStandardMaterial({
    map: textures.plasterAlbedo,
    bumpMap: textures.plasterBump,
    bumpScale: 0.005,
    color: 0xd4cbc0,
    roughness: 0.92,
    metalness: 0.0,
  });
  const accentWallMat = new THREE.MeshStandardMaterial({
    bumpMap: textures.plasterBump,
    bumpScale: 0.006,
    color: 0x3a3d42,
    roughness: 0.88,
    metalness: 0.03,
  });
  const darkWoodMat = new THREE.MeshStandardMaterial({
    map: textures.darkWalnutAlbedo,
    color: 0x5c412d,
    roughness: 0.42,
    metalness: 0.05,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x2f251e, roughness: 0.48, metalness: 0.04 });
  const warmFabricMat = new THREE.MeshPhysicalMaterial({
    map: textures.fabricAlbedo,
    bumpMap: textures.fabricBump,
    bumpScale: 0.014,
    color: 0x6b645c,
    roughness: 0.92,
    sheen: 0.35,
    sheenRoughness: 0.85,
    sheenColor: new THREE.Color(0xcabfae),
  });
  const curtainMat = new THREE.MeshPhysicalMaterial({
    map: textures.curtainAlbedo,
    bumpMap: textures.fabricBump,
    bumpScale: 0.01,
    color: 0x766e65,
    roughness: 0.94,
    sheen: 0.25,
    sheenRoughness: 0.88,
  });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x232529, roughness: 0.28, metalness: 0.86 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xbcc1c8, roughness: 0.16, metalness: 0.94 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xc2995c, roughness: 0.24, metalness: 0.9 });
  const graniteMat = new THREE.MeshStandardMaterial({
    map: textures.graniteAlbedo,
    roughness: 0.26,
    metalness: 0.16,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xa0b9d0,
    transparent: true,
    opacity: 0.16,
    roughness: 0.06,
    metalness: 0.18,
    clearcoat: 1.0,
    depthWrite: false,
  });

  // Floor & Ceiling (10.2m x 8.6m)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(10.2, 8.6), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(10.2, 8.6),
    new THREE.MeshStandardMaterial({ color: 0xc9c2b8, roughness: 0.95 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = 3.2;
  group.add(ceiling);

  // Subtle recessed ceiling cove molding & trim downlights
  const coveMat = new THREE.MeshStandardMaterial({ color: 0xbab3a8, roughness: 0.9 });
  addBox(group, 10.0, 0.1, 0.12, 0, 3.1, 4.14, coveMat, false, false);
  addBox(group, 10.0, 0.1, 0.12, 0, 3.1, -4.14, coveMat, false, false);
  addBox(group, 0.12, 0.1, 8.4, -4.94, 3.1, 0, coveMat, false, false);
  addBox(group, 0.12, 0.1, 8.4, 4.94, 3.1, 0, coveMat, false, false);

  const canGlowMat = new THREE.MeshBasicMaterial({ color: 0xffdfad });
  [
    [-2.4, -1.6],
    [0.2, -0.4],
    [2.8, -1.5],
    [2.8, 1.8],
    [-1.2, 2.2],
  ].forEach(([lx, lz]) => {
    const bezel = new THREE.Mesh(new THREE.RingGeometry(0.06, 0.095, 18), metalMat);
    bezel.rotation.x = Math.PI / 2;
    bezel.position.set(lx, 3.19, lz);
    group.add(bezel);
    const bulb = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), canGlowMat);
    bulb.rotation.x = Math.PI / 2;
    bulb.position.set(lx, 3.188, lz);
    group.add(bulb);
  });

  // Outer Perimeter Walls
  addBox(group, 10.2, 3.2, 0.2, 0, 0, 4.3, wallMat, false, true); // South (door)
  addBox(group, 0.2, 3.2, 8.6, -5.1, 0, 0, wallMat, false, true); // West (study)
  addBox(group, 0.2, 3.2, 8.6, 5.1, 0, 0, accentWallMat, false, true); // East (kitchen/bed)

  // Panoramic Window Wall (-Z) with deep stone sill & black architectural mullions
  addBox(group, 10.2, 0.62, 0.24, 0, 0, -4.3, wallMat, false, true);
  addBox(group, 9.9, 0.05, 0.34, 0, 0.62, -4.24, graniteMat, false, true); // Honed stone sill
  addBox(group, 10.2, 0.42, 0.24, 0, 2.78, -4.3, wallMat, false, true);
  [-4.92, -2.45, 0, 2.45, 4.92].forEach((mx) => {
    addBox(group, 0.1, 2.18, 0.14, mx, 0.64, -4.3, metalMat, true, false);
  });
  addBox(group, 9.8, 0.06, 0.14, 0, 2.08, -4.3, metalMat, false, false); // Transom bar
  const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(9.8, 2.14), glassMat);
  winGlass.position.set(0, 1.72, -4.24);
  group.add(winGlass);

  // Full-height Pleated Linen Curtains + Brass Rod & Finials
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 9.6, 12), brassMat);
  rod.rotation.z = Math.PI / 2;
  rod.position.set(0, 2.86, -4.02);
  group.add(rod);
  [-4.82, 4.82].forEach((fx) => {
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), brassMat);
    finial.position.set(fx, 2.86, -4.02);
    group.add(finial);
  });
  addPleatedCurtain(group, -4.18, 1.15, -4.0, curtainMat);
  addPleatedCurtain(group, 4.18, 1.15, -4.0, curtainMat);
  addPleatedCurtain(group, -2.45, 0.55, -4.0, curtainMat);
  addPleatedCurtain(group, 2.45, 0.55, -4.0, curtainMat);

  // Baseboards + Wall-Floor Ambient Occlusion Strips
  addBox(group, 9.9, 0.13, 0.035, 0, 0, 4.18, trimMat, false, true);
  addBox(group, 9.9, 0.13, 0.035, 0, 0, -4.16, trimMat, false, true);
  addBox(group, 0.035, 0.13, 8.4, -4.98, 0, 0, trimMat, false, true);
  addBox(group, 0.035, 0.13, 8.4, 4.98, 0, 0, trimMat, false, true);

  addAOStrip(group, 10.0, 0.55, 0, 3.92, 0, textures.aoStripTex);
  addAOStrip(group, 10.0, 0.55, 0, -3.9, Math.PI, textures.aoStripTex);
  addAOStrip(group, 8.4, 0.55, -4.72, 0, -Math.PI / 2, textures.aoStripTex);
  addAOStrip(group, 8.4, 0.55, 4.72, 0, Math.PI / 2, textures.aoStripTex);

  // Electrical Switches & Outlets at realistic heights
  addSwitchPlate(group, 0.92, 1.22, 4.18, Math.PI, false); // Entrance light switch
  addSwitchPlate(group, 1.12, 1.22, 4.18, Math.PI, false); // Dimmer
  addSwitchPlate(group, -4.98, 0.36, -0.35, Math.PI / 2, true); // Study outlet
  addSwitchPlate(group, -4.98, 0.36, -2.75, Math.PI / 2, true);
  addSwitchPlate(group, -1.6, 0.36, 4.18, Math.PI, true);
  addSwitchPlate(group, 4.98, 1.22, 1.1, -Math.PI / 2, false); // Kitchen switch

  // Exterior 3D Parallax City Towers + Evening Horizon Backdrop
  const cityPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 12),
    new THREE.MeshBasicMaterial({ map: textures.citySkyline, fog: false })
  );
  cityPlane.position.set(0, 2.4, -15.5);
  group.add(cityPlane);

  const towerMat = new THREE.MeshStandardMaterial({ color: 0x101620, roughness: 0.72, metalness: 0.25 });
  const winGlowWarm = new THREE.MeshBasicMaterial({ color: 0xe6b575 });
  const winGlowCool = new THREE.MeshBasicMaterial({ color: 0x8db2d6 });
  [
    { x: -6.2, z: -9.8, w: 2.2, h: 6.5 },
    { x: -2.4, z: -11.4, w: 1.9, h: 8.2 },
    { x: 1.8, z: -10.5, w: 2.6, h: 7.4 },
    { x: 5.9, z: -9.2, w: 2.1, h: 6.8 },
  ].forEach((t, ti) => {
    addBox(group, t.w, t.h, 1.8, t.x, -2.6, t.z, towerMat, false, false);
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 3; c++) {
        if ((ti * 7 + r * 3 + c) % 2 === 0) {
          const pane = new THREE.Mesh(
            new THREE.PlaneGeometry(0.18, 0.24),
            (r + c + ti) % 3 === 0 ? winGlowCool : winGlowWarm
          );
          pane.position.set(t.x - 0.55 + c * 0.55, -0.4 + r * 0.72, t.z + 0.91);
          group.add(pane);
        }
      }
    }
  });

  // Cinematic Warm Interior Lighting Rig + Cool Evening Window Fill
  const hemi = new THREE.HemisphereLight(0x8fa8c8, 0x6e4d34, 0.58);
  group.add(hemi);

  const warmKey = new THREE.DirectionalLight(0xffcfa0, 1.45);
  warmKey.position.set(-2.8, 5.2, 2.2);
  warmKey.castShadow = true;
  warmKey.shadow.mapSize.set(1024, 1024);
  warmKey.shadow.camera.left = -6.5;
  warmKey.shadow.camera.right = 6.5;
  warmKey.shadow.camera.top = 6.5;
  warmKey.shadow.camera.bottom = -6.5;
  warmKey.shadow.bias = -0.0004;
  warmKey.shadow.normalBias = 0.025;
  group.add(warmKey);

  const deskLampLight = new THREE.PointLight(0xffb468, 7.2, 7.0, 1.6);
  deskLampLight.position.set(-4.15, 1.38, -1.78);
  group.add(deskLampLight);

  const floorLampLight = new THREE.PointLight(0xffc98a, 5.8, 8.2, 1.6);
  floorLampLight.position.set(1.2, 1.85, -1.55);
  group.add(floorLampLight);

  const kitchenStripLight = new THREE.PointLight(0xffd7a8, 3.2, 5.5, 1.8);
  kitchenStripLight.position.set(4.1, 1.55, -1.6);
  group.add(kitchenStripLight);

  const cityRimLight = new THREE.DirectionalLight(0x6c96c4, 0.78);
  cityRimLight.position.set(0, 2.4, -7);
  group.add(cityRimLight);

  /* ---------------- LIVING ROOM ---------------- */
  const rug = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 2.5),
    new THREE.MeshStandardMaterial({
      map: textures.rugTex,
      bumpMap: textures.fabricBump,
      bumpScale: 0.008,
      roughness: 0.96,
    })
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(-0.2, 0.012, -0.45);
  rug.receiveShadow = true;
  group.add(rug);

  // Detailed Modern 3-Seat Sofa (walnut tapered legs, piped cushions, throw blanket, 3 pillows)
  addContactRect(group, 2.55, 1.15, -0.2, -1.72, textures.contactShadowTex, 0.55);
  [-1.2, 0.8].forEach((lx) => {
    [-2.06, -1.32].forEach((lz) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.018, 0.16, 10), darkWoodMat);
      leg.position.set(lx, 0.08, lz);
      leg.castShadow = true;
      group.add(leg);
    });
  });
  addBox(group, 2.38, 0.18, 0.9, -0.2, 0.16, -1.7, darkWoodMat); // Base plinth
  [-0.92, -0.2, 0.52].forEach((cx) => {
    addBox(group, 0.69, 0.15, 0.76, cx, 0.34, -1.64, warmFabricMat); // Seat cushions
    const back = addBox(group, 0.68, 0.44, 0.18, cx, 0.46, -1.96, warmFabricMat);
    back.rotation.x = -0.14;
  });
  addBox(group, 2.38, 0.46, 0.16, -0.2, 0.34, -2.08, warmFabricMat); // Rear frame
  addBox(group, 0.18, 0.54, 0.9, -1.3, 0.16, -1.7, warmFabricMat); // Arm L
  addBox(group, 0.18, 0.54, 0.9, 0.9, 0.16, -1.7, warmFabricMat);  // Arm R
  pushBox(-0.2, -1.7, 2.48, 1.02);

  // Draped knit throw blanket over right arm
  const throwMat = new THREE.MeshPhysicalMaterial({
    color: 0x454e59,
    bumpMap: textures.fabricBump,
    bumpScale: 0.015,
    roughness: 0.95,
    sheen: 0.4,
  });
  addBox(group, 0.24, 0.05, 0.52, 0.9, 0.7, -1.58, throwMat);
  const drape = addBox(group, 0.04, 0.44, 0.48, 1.01, 0.28, -1.58, throwMat);
  drape.rotation.z = -0.04;

  // 3 Angled throw pillows
  const pillowA = new THREE.MeshPhysicalMaterial({ color: 0x8b6c4f, bumpMap: textures.fabricBump, bumpScale: 0.01, roughness: 0.92, sheen: 0.3 });
  const pillowB = new THREE.MeshPhysicalMaterial({ color: 0x424a52, bumpMap: textures.fabricBump, bumpScale: 0.01, roughness: 0.92, sheen: 0.3 });
  const p1 = addBox(group, 0.36, 0.32, 0.13, -0.96, 0.48, -1.76, pillowA);
  p1.rotation.set(-0.22, 0.32, 0.08);
  const p2 = addBox(group, 0.32, 0.28, 0.12, -0.68, 0.46, -1.8, pillowB);
  p2.rotation.set(-0.18, 0.18, -0.05);
  const p3 = addBox(group, 0.36, 0.32, 0.13, 0.56, 0.48, -1.76, pillowA);
  p3.rotation.set(-0.2, -0.28, -0.08);

  // Walnut & Glass Coffee Table with household props
  addContactRect(group, 1.55, 0.9, -0.2, -0.25, textures.contactShadowTex, 0.46);
  [-0.58, 0.58].forEach((lx) => {
    [-0.27, 0.27].forEach((lz) => {
      addBox(group, 0.032, 0.4, 0.032, -0.2 + lx, 0, -0.25 + lz, metalMat);
    });
  });
  addBox(group, 1.2, 0.03, 0.58, -0.2, 0.16, -0.25, darkWoodMat); // Lower shelf
  addBox(group, 1.28, 0.025, 0.68, -0.2, 0.39, -0.25, glassMat, false, true); // Glass top
  addBox(group, 1.3, 0.028, 0.03, -0.2, 0.388, -0.59, metalMat);
  addBox(group, 1.3, 0.028, 0.03, -0.2, 0.388, 0.09, metalMat);
  addBox(group, 0.03, 0.028, 0.68, -0.85, 0.388, -0.25, metalMat);
  addBox(group, 0.03, 0.028, 0.68, 0.45, 0.388, -0.25, metalMat);
  pushBox(-0.2, -0.25, 1.36, 0.78);

  // Coffee table clutter (coaster, saucer + mug, book, glasses, remote)
  const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.058, 0.014, 16), new THREE.MeshStandardMaterial({ color: 0xd9d4ca, roughness: 0.26 }));
  saucer.position.set(0.18, 0.422, -0.18);
  group.add(saucer);
  const mugMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.038, 0.088, 16), new THREE.MeshStandardMaterial({ color: 0xe3ded4, roughness: 0.24 }));
  mugMesh.position.set(0.18, 0.47, -0.18);
  mugMesh.castShadow = true;
  group.add(mugMesh);
  // Book & remote
  const coffeeBook = addBox(group, 0.24, 0.028, 0.17, -0.1, 0.416, -0.34, new THREE.MeshStandardMaterial({ color: 0x3f4c59, roughness: 0.8 }));
  coffeeBook.rotation.y = 0.24;
  addBox(group, 0.22, 0.02, 0.16, -0.09, 0.444, -0.34, new THREE.MeshStandardMaterial({ color: 0xc9c1b2, roughness: 0.82 })).rotation.y = 0.18;
  addBox(group, 0.045, 0.016, 0.15, 0.22, 0.416, -0.4, metalMat).rotation.y = -0.3;

  // Smartphone on coffee table (interactive)
  const phoneMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.085, 0.012, 0.165),
    new THREE.MeshStandardMaterial({
      color: 0x161920,
      roughness: 0.16,
      metalness: 0.78,
      emissive: 0x5c80a8,
      emissiveIntensity: 0.7,
    })
  );
  phoneMesh.position.set(-0.46, 0.422, -0.2);
  phoneMesh.rotation.y = 0.28;
  group.add(phoneMesh);
  interactables.push({
    id: 'apt_phone',
    label: 'Smartphone',
    actionVerb: 'Check Phone',
    position: new THREE.Vector3(-0.46, 0.56, -0.2),
    radius: 1.85,
    markerMesh: addInteractBeacon(group, -0.46, 0.43, -0.2, 0x7ba5cf),
  });

  // Media Console & Slim OLED TV (South-Center opposite sofa? Wait: avoid blocking door — place on West/living flank near study divider? Place low console along center-right facing sofa? Wait — at z=1.55 would block room walking. Better: low console on East-north flank? Let's place a sleek tall Bookshelf on South-West wall & Framed Art Prints on walls, keeping walking lanes completely clear!)
  // Tall Architectural Bookshelf (South-West corner next to console)
  addContactRect(group, 1.35, 0.52, -4.15, 3.85, textures.contactShadowTex, 0.48);
  addBox(group, 1.24, 2.08, 0.36, -4.15, 0, 3.85, darkWoodMat);
  for (let sh = 0; sh < 5; sh++) {
    addBox(group, 1.16, 0.03, 0.34, -4.15, 0.18 + sh * 0.4, 3.8, metalMat);
  }
  const bookColors = [0x3b4856, 0x7d4c3e, 0xc8c0b2, 0x455346, 0x262930, 0x99794f];
  for (let sh = 0; sh < 4; sh++) {
    for (let bi = 0; bi < 7; bi++) {
      if (sh === 2 && bi === 3) continue; // breathing gap with ceramic bowl
      const bh = 0.22 + ((sh * 5 + bi * 3) % 4) * 0.025;
      const bw = 0.055 + ((bi + sh) % 2) * 0.025;
      const bx = -4.6 + bi * 0.13;
      addBox(
        group,
        bw,
        bh,
        0.22,
        bx,
        0.21 + sh * 0.4,
        3.78,
        new THREE.MeshStandardMaterial({ color: bookColors[(sh + bi) % bookColors.length], roughness: 0.84 }),
        false,
        true
      );
    }
  }
  // Ceramic vessel on shelf gap
  const vase = new THREE.Mesh(
    new THREE.LatheGeometry(
      [new THREE.Vector2(0.05, 0), new THREE.Vector2(0.085, 0.09), new THREE.Vector2(0.04, 0.2), new THREE.Vector2(0.048, 0.24)],
      14
    ),
    new THREE.MeshStandardMaterial({ color: 0xd9d2c7, roughness: 0.45 })
  );
  vase.position.set(-4.21, 1.01, 3.78);
  group.add(vase);
  pushBox(-4.15, 3.85, 1.32, 0.48);

  // Brass Floor Lamp with Drum Shade beside sofa
  addBox(group, 0.34, 0.035, 0.34, 1.25, 0, -1.72, metalMat);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 1.62, 12), brassMat);
  pole.position.set(1.25, 0.84, -1.72);
  pole.castShadow = true;
  group.add(pole);
  const shade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.24, 0.32, 22, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0xe6d6bc,
      emissive: 0xffb970,
      emissiveIntensity: 0.88,
      side: THREE.DoubleSide,
      roughness: 0.9,
    })
  );
  shade.position.set(1.25, 1.62, -1.72);
  group.add(shade);

  // Framed Minimalist Art Prints on Living Walls
  const makeWallPrint = (tex: THREE.Texture, x: number, y: number, z: number, rotY: number) => {
    const fg = new THREE.Group();
    fg.position.set(x, y, z);
    fg.rotation.y = rotY;
    fg.add(new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.96, 0.035), trimMat));
    const art = new THREE.Mesh(
      new THREE.PlaneGeometry(0.68, 0.88),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.72 })
    );
    art.position.z = 0.02;
    fg.add(art);
    group.add(fg);
  };
  makeWallPrint(textures.artPrintATex, -2.55, 1.72, 4.17, Math.PI);
  makeWallPrint(textures.artPrintBTex, -4.97, 1.72, 0.35, Math.PI / 2);

  /* ---------------- STUDY CORNER (WEST WALL) ---------------- */
  addContactRect(group, 1.25, 2.45, -4.45, -1.5, textures.contactShadowTex, 0.5);
  addBox(group, 0.86, 0.055, 2.26, -4.45, 0.725, -1.5, darkWoodMat);
  [-4.79, -4.11].forEach((lx) => {
    [-2.52, -0.48].forEach((lz) => {
      addBox(group, 0.055, 0.725, 0.055, lx, 0, lz, metalMat);
    });
  });
  pushBox(-4.45, -1.5, 0.96, 2.34);

  // Leather desk mat
  const deskMat = new THREE.Mesh(
    new THREE.PlaneGeometry(0.54, 0.92),
    new THREE.MeshStandardMaterial({ color: 0x222429, roughness: 0.74 })
  );
  deskMat.rotation.x = -Math.PI / 2;
  deskMat.position.set(-4.35, 0.783, -1.5);
  group.add(deskMat);

  // Articulated brass & matte black task lamp on study desk
  addBox(group, 0.16, 0.02, 0.16, -4.55, 0.78, -2.02, metalMat);
  const armCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-4.55, 0.8, -2.02),
    new THREE.Vector3(-4.62, 1.12, -2.02),
    new THREE.Vector3(-4.36, 1.28, -1.86),
  ]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(armCurve, 14, 0.012, 8, false), brassMat));
  const lampHead = new THREE.Mesh(
    new THREE.ConeGeometry(0.088, 0.13, 14),
    new THREE.MeshStandardMaterial({ color: 0x232529, roughness: 0.3, metalness: 0.75 })
  );
  lampHead.position.set(-4.32, 1.24, -1.82);
  lampHead.rotation.z = -0.35;
  group.add(lampHead);
  const bulbDot = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), canGlowMat);
  bulbDot.position.set(-4.31, 1.19, -1.81);
  group.add(bulbDot);

  // Ergonomic Swivel Chair (5-star caster base, armrests, contoured backrest)
  const chairGroup = new THREE.Group();
  chairGroup.position.set(-3.55, 0, -1.5);
  chairGroup.rotation.y = 0.14;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const leg = addBox(chairGroup, 0.3, 0.028, 0.036, Math.cos(a) * 0.15, 0.055, Math.sin(a) * 0.15, metalMat);
    leg.rotation.y = -a;
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.024, 10), metalMat);
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(Math.cos(a) * 0.28, 0.026, Math.sin(a) * 0.28);
    chairGroup.add(wheel);
  }
  const stemChair = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.38, 12), chromeMat);
  stemChair.position.y = 0.26;
  chairGroup.add(stemChair);
  addBox(chairGroup, 0.48, 0.065, 0.48, 0, 0.45, 0, accentWallMat); // Cushion
  addBox(chairGroup, 0.07, 0.52, 0.44, 0.22, 0.5, 0, accentWallMat).rotation.z = -0.08; // Back
  [-0.25, 0.25].forEach((az) => {
    addBox(chairGroup, 0.032, 0.2, 0.032, 0.02, 0.5, az, metalMat);
    addBox(chairGroup, 0.26, 0.026, 0.055, 0.02, 0.69, az, metalMat);
  });
  group.add(chairGroup);

  // Detailed Laptop on Study Desk (keyboard texture + glowing screen)
  addBox(group, 0.26, 0.018, 0.38, -4.34, 0.784, -1.5, metalMat);
  const kbPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.24, 0.34),
    new THREE.MeshStandardMaterial({ map: textures.laptopKeyboardTex, roughness: 0.48 })
  );
  kbPlane.rotation.x = -Math.PI / 2;
  kbPlane.rotation.z = -Math.PI / 2;
  kbPlane.position.set(-4.34, 0.804, -1.5);
  group.add(kbPlane);

  const laptopScreenMat = new THREE.MeshStandardMaterial({
    map: textures.laptopResignScreen,
    emissiveMap: textures.laptopResignScreen,
    emissive: 0xffffff,
    emissiveIntensity: 0.85,
    roughness: 0.16,
  });
  const laptopLid = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.245, 0.38), metalMat);
  laptopLid.position.set(-4.48, 0.916, -1.5);
  laptopLid.rotation.z = -0.18;
  group.add(laptopLid);
  const laptopDisplay = new THREE.Mesh(new THREE.PlaneGeometry(0.355, 0.215), laptopScreenMat);
  laptopDisplay.position.set(-4.467, 0.916, -1.5);
  laptopDisplay.rotation.y = Math.PI / 2;
  group.add(laptopDisplay);

  // Wireless mouse & pen holder cup
  const mouse = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 8), metalMat);
  mouse.scale.set(1.35, 0.65, 0.9);
  mouse.position.set(-4.26, 0.798, -1.16);
  group.add(mouse);
  const penCup = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.035, 0.095, 12), new THREE.MeshStandardMaterial({ color: 0x3b444e, roughness: 0.65 }));
  penCup.position.set(-4.56, 0.828, -0.96);
  group.add(penCup);
  [0, 1, 2].forEach((pi) => {
    const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.14, 6), pi === 0 ? brassMat : metalMat);
    pen.position.set(-4.56 + (pi - 1) * 0.014, 0.89, -0.96 + (pi % 2) * 0.012);
    pen.rotation.z = (pi - 1) * 0.16;
    group.add(pen);
  });

  interactables.push({
    id: 'apt_laptop',
    label: 'Personal Laptop',
    actionVerb: 'Inspect Email',
    position: new THREE.Vector3(-4.2, 0.96, -1.5),
    radius: 2.15,
    markerMesh: addInteractBeacon(group, -4.15, 0.806, -1.5, 0xd9a162),
  });

  // Employee ID Card + Blue Lanyard on desk
  const idCardMesh = addBox(
    group,
    0.095,
    0.008,
    0.135,
    -4.24,
    0.783,
    -0.82,
    new THREE.MeshStandardMaterial({ color: 0xe4e0d6, roughness: 0.32 })
  );
  idCardMesh.rotation.y = 0.42;
  interactables.push({
    id: 'apt_id_card',
    label: 'Employee ID Card',
    actionVerb: 'Inspect Badge',
    position: new THREE.Vector3(-4.24, 0.84, -0.82),
    radius: 1.85,
  });

  // Framed Family Photograph on desk corner (uses actual generated image texture!)
  const photoGroup = new THREE.Group();
  photoGroup.position.set(-4.56, 0.782, -2.28);
  photoGroup.rotation.y = 0.62;
  const frameOuter = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.25, 0.32), darkWoodMat);
  frameOuter.position.y = 0.125;
  frameOuter.castShadow = true;
  photoGroup.add(frameOuter);
  const photoFaceMat = new THREE.MeshStandardMaterial({
    map: textures.photoOriginalTex,
    roughness: 0.24,
    metalness: 0.04,
  });
  const photoFace = new THREE.Mesh(new THREE.PlaneGeometry(0.255, 0.195), photoFaceMat);
  photoFace.position.set(0.018, 0.125, 0);
  photoFace.rotation.y = Math.PI / 2;
  photoGroup.add(photoFace);
  group.add(photoGroup);
  interactables.push({
    id: 'apt_photo',
    label: 'Family Photograph',
    actionVerb: 'Examine Photo',
    position: new THREE.Vector3(-4.5, 0.94, -2.28),
    radius: 1.9,
  });

  // Wall Calendar above study desk
  const calMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.56, 0.72),
    new THREE.MeshStandardMaterial({ map: textures.calendarTex, roughness: 0.85 })
  );
  calMesh.position.set(-4.97, 1.84, -2.18);
  calMesh.rotation.y = Math.PI / 2;
  group.add(calMesh);
  interactables.push({
    id: 'apt_calendar',
    label: 'Wall Calendar',
    actionVerb: 'Read Calendar',
    position: new THREE.Vector3(-4.85, 1.78, -2.18),
    radius: 2.0,
  });

  // Minimalist Wall Clock (West wall toward south)
  const clockMesh = new THREE.Mesh(
    new THREE.CircleGeometry(0.26, 36),
    new THREE.MeshStandardMaterial({ map: textures.clockTex, roughness: 0.38 })
  );
  clockMesh.position.set(-4.97, 2.06, 1.62);
  clockMesh.rotation.y = Math.PI / 2;
  group.add(clockMesh);
  interactables.push({
    id: 'apt_clock',
    label: 'Wall Clock',
    actionVerb: 'Inspect Clock',
    position: new THREE.Vector3(-4.8, 1.95, 1.62),
    radius: 2.1,
  });

  // Entryway Console Table + Notebook + Brass Key Bowl
  addContactRect(group, 1.75, 0.56, -2.45, 3.85, textures.contactShadowTex, 0.45);
  addBox(group, 1.56, 0.04, 0.42, -2.45, 0.72, 3.85, darkWoodMat);
  [-3.16, -1.74].forEach((lx) => {
    [3.68, 4.0].forEach((lz) => {
      addBox(group, 0.036, 0.72, 0.036, lx, 0, lz, metalMat);
    });
  });
  pushBox(-2.45, 3.85, 1.64, 0.52);

  const notebookMesh = addBox(
    group,
    0.21,
    0.028,
    0.27,
    -2.55,
    0.76,
    3.82,
    new THREE.MeshStandardMaterial({ color: 0x3b4959, roughness: 0.82 })
  );
  notebookMesh.rotation.y = -0.18;
  const keyBowl = new THREE.Mesh(
    new THREE.LatheGeometry(
      [new THREE.Vector2(0.01, 0), new THREE.Vector2(0.08, 0.01), new THREE.Vector2(0.11, 0.045)],
      16
    ),
    brassMat
  );
  keyBowl.position.set(-2.05, 0.76, 3.84);
  group.add(keyBowl);
  interactables.push({
    id: 'apt_notebook',
    label: 'Field Notebook',
    actionVerb: 'Read Notes',
    position: new THREE.Vector3(-2.55, 0.84, 3.82),
    radius: 1.9,
  });

  /* ---------------- KITCHEN (EAST-NORTH) ---------------- */
  addBox(group, 0.86, 0.9, 2.75, 4.46, 0, -1.6, darkWoodMat);
  addBox(group, 0.92, 0.05, 2.8, 4.46, 0.9, -1.6, graniteMat);
  // Subway tile backsplash
  const backsplash = new THREE.Mesh(
    new THREE.PlaneGeometry(2.75, 0.68),
    new THREE.MeshStandardMaterial({ map: textures.backsplashAlbedo, roughness: 0.45 })
  );
  backsplash.rotation.y = -Math.PI / 2;
  backsplash.position.set(4.97, 1.29, -1.6);
  group.add(backsplash);
  // Upper cabinets + brass pulls
  addBox(group, 0.44, 0.86, 2.7, 4.74, 1.62, -1.6, darkWoodMat);
  [-2.35, -1.55, -0.75].forEach((cz) => {
    addBox(group, 0.02, 0.14, 0.018, 4.5, 1.78, cz, brassMat, false, false);
    addBox(group, 0.02, 0.16, 0.018, 4.01, 0.66, cz, brassMat, false, false);
  });
  // Stainless steel fridge
  addBox(group, 0.64, 1.98, 0.86, 4.54, 0, -3.45, new THREE.MeshStandardMaterial({ color: 0x868c94, roughness: 0.34, metalness: 0.84 }));
  addBox(group, 0.024, 0.72, 0.024, 4.19, 0.98, -3.38, chromeMat);
  // Curved kitchen faucet & sink basin
  addBox(group, 0.48, 0.018, 0.62, 4.42, 0.946, -1.55, metalMat);
  const spoutCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(4.68, 0.95, -1.55),
    new THREE.Vector3(4.68, 1.24, -1.55),
    new THREE.Vector3(4.52, 1.28, -1.55),
    new THREE.Vector3(4.46, 1.18, -1.55),
  ]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(spoutCurve, 16, 0.016, 10, false), chromeMat));
  // Espresso machine & wooden cutting board
  addBox(group, 0.28, 0.34, 0.24, 4.48, 0.95, -2.55, metalMat);
  addBox(group, 0.08, 0.05, 0.18, 4.35, 1.22, -2.55, chromeMat);
  addBox(group, 0.32, 0.025, 0.44, 4.38, 0.95, -0.78, new THREE.MeshStandardMaterial({ color: 0x8c623d, roughness: 0.68 }));
  pushBox(4.45, -2.2, 1.05, 3.65);

  // Kitchen Island + 2 Bar Stools
  addContactRect(group, 1.3, 2.3, 2.55, -1.55, textures.contactShadowTex, 0.48);
  addBox(group, 0.92, 0.9, 1.98, 2.55, 0, -1.55, accentWallMat);
  addBox(group, 1.04, 0.05, 2.1, 2.55, 0.9, -1.55, graniteMat);
  [-2.0, -1.1].forEach((sz) => {
    const stoolSeat = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.05, 18), darkWoodMat);
    stoolSeat.position.set(1.88, 0.64, sz);
    stoolSeat.castShadow = true;
    group.add(stoolSeat);
    const stoolPost = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.62, 10), metalMat);
    stoolPost.position.set(1.88, 0.32, sz);
    group.add(stoolPost);
    const stoolBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.03, 14), metalMat);
    stoolBase.position.set(1.88, 0.015, sz);
    group.add(stoolBase);
  });
  pushBox(2.55, -1.55, 1.25, 2.15);

  /* ---------------- BEDROOM (EAST-SOUTH) ---------------- */
  addContactRect(group, 2.3, 2.55, 3.45, 2.45, textures.contactShadowTex, 0.52);
  addBox(group, 1.98, 0.3, 2.24, 3.45, 0, 2.45, darkWoodMat); // Platform frame
  addBox(group, 2.12, 1.08, 0.14, 3.45, 0.1, 3.56, warmFabricMat); // Upholstered headboard
  addBox(group, 1.84, 0.24, 2.08, 3.45, 0.3, 2.45, new THREE.MeshStandardMaterial({ color: 0xdedad2, roughness: 0.92 }));
  addBox(group, 1.86, 0.14, 1.48, 3.45, 0.46, 2.15, new THREE.MeshPhysicalMaterial({ color: 0x45515e, bumpMap: textures.fabricBump, bumpScale: 0.012, roughness: 0.94, sheen: 0.35 }));
  // Folded bed runner blanket
  addBox(group, 1.9, 0.045, 0.56, 3.45, 0.585, 1.66, throwMat);
  // 4 Plump pillows
  [
    [3.02, 0.56, 3.16],
    [3.88, 0.56, 3.16],
    [3.02, 0.64, 3.04],
    [3.88, 0.64, 3.04],
  ].forEach(([px, py, pz], idx) => {
    const pil = addBox(
      group,
      idx < 2 ? 0.66 : 0.54,
      0.13,
      0.34,
      px,
      py,
      pz,
      new THREE.MeshStandardMaterial({ color: idx < 2 ? 0xe6e2d8 : 0x8b6c4f, roughness: 0.94 })
    );
    pil.rotation.x = idx < 2 ? 0.28 : 0.45;
  });
  // Twin Nightstands + Warm Bedside Lamp
  addBox(group, 0.48, 0.48, 0.44, 2.16, 0, 3.25, darkWoodMat);
  addBox(group, 0.02, 0.02, 0.14, 2.16, 0.32, 3.02, brassMat);
  const bedLampShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.14, 0.2, 16, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xe6d4b8, emissive: 0xffb870, emissiveIntensity: 0.72, side: THREE.DoubleSide })
  );
  bedLampShade.position.set(2.16, 0.68, 3.25);
  group.add(bedLampShade);
  pushBox(3.45, 2.45, 2.35, 2.4);

  // Potted Indoor Fiddle-Leaf Plant by window (curved branches + multi-angle leaves)
  const pot = new THREE.Mesh(
    new THREE.LatheGeometry(
      [new THREE.Vector2(0.14, 0), new THREE.Vector2(0.18, 0.24), new THREE.Vector2(0.22, 0.44), new THREE.Vector2(0.2, 0.44)],
      18
    ),
    new THREE.MeshStandardMaterial({ color: 0xc2b9ac, roughness: 0.86 })
  );
  pot.position.set(1.58, 0, -3.55);
  pot.castShadow = true;
  group.add(pot);
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x355436, roughness: 0.56, metalness: 0.04 });
  [0, 1, 2, 3, 4, 5, 6, 7].forEach((i) => {
    const a = (i / 8) * Math.PI * 2;
    const h = 0.85 + (i % 4) * 0.24;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, h, 8), darkWoodMat);
    stem.position.set(1.58 + Math.cos(a) * 0.05, h * 0.5 + 0.35, -3.55 + Math.sin(a) * 0.05);
    stem.rotation.z = Math.cos(a) * 0.14;
    group.add(stem);
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), leafMat);
    leaf.scale.set(1.2, 0.2, 0.72);
    leaf.position.set(1.58 + Math.cos(a) * 0.2, h + 0.34, -3.55 + Math.sin(a) * 0.2);
    leaf.rotation.set(0.2 * Math.sin(a), a, Math.cos(a) * 0.35);
    leaf.castShadow = true;
    group.add(leaf);
  });

  // Entrance Door with Architrave, Lever Handle, Deadbolt & Peephole
  addBox(group, 1.38, 2.48, 0.16, 0, 0, 4.18, trimMat); // Frame
  addBox(group, 1.18, 2.38, 0.1, 0, 0, 4.16, darkWoodMat); // Door leaf
  addBox(group, 0.14, 0.028, 0.075, 0.42, 1.04, 4.08, brassMat); // Lever handle
  const deadbolt = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.03, 12), brassMat);
  deadbolt.rotation.x = Math.PI / 2;
  deadbolt.position.set(0.45, 1.2, 4.1);
  group.add(deadbolt);
  const peephole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.03, 10), chromeMat);
  peephole.rotation.x = Math.PI / 2;
  peephole.position.set(0, 1.62, 4.1);
  group.add(peephole);
  interactables.push({
    id: 'apt_door',
    label: 'Entrance Door · To Office',
    actionVerb: 'Go to Office',
    position: new THREE.Vector3(0, 1.15, 3.8),
    radius: 2.1,
    markerMesh: addInteractBeacon(group, 0, 0.025, 3.65, 0xc98a4b),
  });

  // Subtle Scene 5 anomaly controller (updates real desk photograph too!)
  const applyAnomaly = (active: boolean) => {
    if (active) {
      laptopScreenMat.map = textures.laptopFinalScreen;
      laptopScreenMat.emissiveMap = textures.laptopFinalScreen;
      laptopScreenMat.needsUpdate = true;
      photoFaceMat.map = textures.photoAlteredTex;
      photoFaceMat.needsUpdate = true;
      photoGroup.position.set(-4.56, 0.782, -2.02);
      photoGroup.rotation.y = 1.05;
      mugMesh.position.set(-4.15, 0.825, -1.92);
      saucer.position.set(-4.15, 0.79, -1.92);
      warmKey.color.setHex(0xb4c8de);
      warmKey.intensity = 1.05;
      deskLampLight.color.setHex(0xd6a67e);
      deskLampLight.intensity = 4.6;
      floorLampLight.color.setHex(0xc29e80);
      floorLampLight.intensity = 3.8;
      clockMesh.rotation.z = -0.35;
    } else {
      laptopScreenMat.map = textures.laptopResignScreen;
      laptopScreenMat.emissiveMap = textures.laptopResignScreen;
      laptopScreenMat.needsUpdate = true;
      photoFaceMat.map = textures.photoOriginalTex;
      photoFaceMat.needsUpdate = true;
      photoGroup.position.set(-4.56, 0.782, -2.28);
      photoGroup.rotation.y = 0.62;
      mugMesh.position.set(0.18, 0.47, -0.18);
      saucer.position.set(0.18, 0.422, -0.18);
      warmKey.color.setHex(0xffcfa0);
      warmKey.intensity = 1.45;
      deskLampLight.color.setHex(0xffb468);
      deskLampLight.intensity = 7.2;
      floorLampLight.color.setHex(0xffc98a);
      floorLampLight.intensity = 5.8;
      clockMesh.rotation.z = 0;
    }
  };

  return {
    group,
    bounds: { minX: -4.85, maxX: 4.85, minZ: -3.9, maxZ: 4.02 },
    colliders,
    interactables,
    npcs: {},
    backgroundColor: 0x0e131b,
    fogColor: 0x101620,
    fogNear: 12,
    fogFar: 28,
    applyAnomaly,
  };
}

/* -------------------------------------------------------------------------- */
/* ENVIRONMENT B: VERIDIAN SYSTEMS CORPORATE OFFICE (FLOOR 4)                 */
/* -------------------------------------------------------------------------- */
function buildOffice(textures: ProceduralTextureSet): BuiltLocation {
  const group = new THREE.Group();
  const colliders: AABB[] = [];
  const interactables: WorldInteractable[] = [];
  const pushBox = (cx: number, cz: number, w: number, d: number) => {
    colliders.push({ minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2 });
  };

  const carpetMat = new THREE.MeshStandardMaterial({ map: textures.carpetAlbedo, roughness: 0.94 });
  const marbleMat = new THREE.MeshStandardMaterial({ map: textures.marbleAlbedo, roughness: 0.25, metalness: 0.08 });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xd9dde2, roughness: 0.88 });
  const darkSlateMat = new THREE.MeshStandardMaterial({ color: 0x2a3038, roughness: 0.42, metalness: 0.3 });
  const deskWoodMat = new THREE.MeshStandardMaterial({ color: 0x9b8266, roughness: 0.55 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x3b414a, roughness: 0.3, metalness: 0.82 });
  const glassWallMat = new THREE.MeshStandardMaterial({
    color: 0xb0cadc,
    transparent: true,
    opacity: 0.22,
    roughness: 0.1,
    metalness: 0.15,
    depthWrite: false,
  });
  const monitorGlowMat = new THREE.MeshStandardMaterial({
    color: 0x233142,
    emissive: 0x618bb5,
    emissiveIntensity: 0.55,
    roughness: 0.2,
  });

  const mainFloor = new THREE.Mesh(new THREE.PlaneGeometry(18, 12.2), carpetMat);
  mainFloor.rotation.x = -Math.PI / 2;
  mainFloor.receiveShadow = true;
  group.add(mainFloor);

  const marbleZone = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 12.0), marbleMat);
  marbleZone.rotation.x = -Math.PI / 2;
  marbleZone.position.set(-5.8, 0.012, 0);
  marbleZone.receiveShadow = true;
  group.add(marbleZone);

  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 12.2),
    new THREE.MeshStandardMaterial({ color: 0xc8ccd2, roughness: 0.95 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = 3.4;
  group.add(ceiling);

  const stripMat = new THREE.MeshBasicMaterial({ color: 0xf0f4f8 });
  [-5.5, -1.2, 3.2, 6.6].forEach((sx) => {
    [-3, 2.2].forEach((sz) => {
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.26), stripMat);
      strip.rotation.x = Math.PI / 2;
      strip.position.set(sx, 3.38, sz);
      group.add(strip);
    });
  });

  const hemi = new THREE.HemisphereLight(0xe6ecf4, 0x6c727a, 0.85);
  group.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xf6f8fc, 1.3);
  keyLight.position.set(2, 6.5, 4);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.left = -10;
  keyLight.shadow.camera.right = 10;
  keyLight.shadow.camera.top = 7;
  keyLight.shadow.camera.bottom = -7;
  keyLight.shadow.bias = -0.0005;
  group.add(keyLight);

  addBox(group, 18.2, 3.4, 0.25, 0, 0, -6.1, wallMat, false, true);
  addBox(group, 18.2, 3.4, 0.25, 0, 0, 6.1, wallMat, false, true);
  addBox(group, 0.25, 3.4, 12.2, -9.0, 0, 0, wallMat, false, true);
  addBox(group, 0.25, 3.4, 12.2, 9.0, 0, 0, wallMat, false, true);

  const officeSkyline = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 4.2),
    new THREE.MeshBasicMaterial({ map: textures.citySkyline, fog: false })
  );
  officeSkyline.position.set(1.5, 1.9, -6.6);
  group.add(officeSkyline);

  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 0.82),
    new THREE.MeshStandardMaterial({ map: textures.veridianSignTex, roughness: 0.35 })
  );
  sign.position.set(-5.6, 2.1, -5.94);
  group.add(sign);

  addBox(group, 2.6, 1.05, 0.72, -5.4, 0, -2.5, darkSlateMat);
  addBox(group, 2.7, 0.06, 0.8, -5.4, 1.05, -2.5, marbleMat);
  pushBox(-5.4, -2.5, 2.8, 0.9);

  [-0.5, 1.4].forEach((ez) => {
    addBox(group, 0.14, 2.4, 1.35, -8.82, 0, ez, metalMat);
  });
  interactables.push({
    id: 'off_elevator_home',
    label: 'Elevator · Return Home',
    actionVerb: 'Take Elevator',
    position: new THREE.Vector3(-8.2, 1.2, 0.45),
    radius: 2.3,
    markerMesh: addInteractBeacon(group, -7.8, 0.025, 0.45, 0xc98a4b),
  });

  const pods = [
    { x: -1.4, z: 1.8 },
    { x: -1.4, z: 3.4 },
    { x: 1.5, z: 1.8 },
    { x: 1.5, z: 3.4 },
  ];
  pods.forEach((p) => {
    addBox(group, 1.75, 0.05, 0.82, p.x, 0.74, p.z, deskWoodMat);
    addBox(group, 1.75, 0.35, 0.04, p.x, 0.79, p.z - 0.38, darkSlateMat);
    addBox(group, 0.06, 0.74, 0.72, p.x - 0.82, 0, p.z, metalMat);
    addBox(group, 0.06, 0.74, 0.72, p.x + 0.82, 0, p.z, metalMat);
    addBox(group, 0.48, 0.3, 0.03, p.x - 0.28, 0.86, p.z - 0.2, metalMat);
    addBox(group, 0.48, 0.3, 0.03, p.x + 0.28, 0.86, p.z - 0.2, metalMat);
    const s1 = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.26), monitorGlowMat);
    s1.position.set(p.x - 0.28, 1.01, p.z - 0.183);
    group.add(s1);
    const s2 = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.26), monitorGlowMat);
    s2.position.set(p.x + 0.28, 1.01, p.z - 0.183);
    group.add(s2);
    addBox(group, 0.44, 0.06, 0.44, p.x, 0.44, p.z + 0.62, darkSlateMat);
    pushBox(p.x, p.z, 1.88, 1.1);
  });

  interactables.push({
    id: 'off_workstation',
    label: 'Arin’s Workstation (4B-12)',
    actionVerb: 'Inspect Desk',
    position: new THREE.Vector3(-1.4, 1.0, 2.05),
    radius: 2.3,
    markerMesh: addInteractBeacon(group, -1.4, 0.025, 2.85, 0x7ba5cf),
  });

  const confGlass = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.0, 0.06), glassWallMat);
  confGlass.position.set(0.5, 1.5, -1.9);
  group.add(confGlass);
  addBox(group, 0.08, 3.0, 4.0, -1.7, 0, -3.9, darkSlateMat);
  addBox(group, 0.08, 3.0, 4.0, 2.7, 0, -3.9, darkSlateMat);
  addBox(group, 2.8, 0.06, 1.1, 0.5, 0.74, -3.95, deskWoodMat);
  addBox(group, 0.18, 0.74, 0.85, -0.5, 0, -3.95, metalMat);
  addBox(group, 0.18, 0.74, 0.85, 1.5, 0, -3.95, metalMat);
  pushBox(0.5, -3.95, 3.2, 1.6);

  interactables.push({
    id: 'off_conference',
    label: 'Conference Room B4',
    actionVerb: 'Inspect Room',
    position: new THREE.Vector3(0.5, 1.15, -2.5),
    radius: 2.35,
  });

  addBox(group, 0.1, 3.0, 3.9, 4.4, 0, -3.95, darkSlateMat);
  addBox(group, 1.9, 0.06, 0.86, 6.6, 0.74, -4.1, deskWoodMat);
  addBox(group, 1.9, 0.74, 0.08, 6.6, 0, -3.72, darkSlateMat);
  pushBox(6.6, -4.1, 2.1, 1.1);

  addBox(group, 1.65, 0.06, 0.82, 5.9, 0.74, 3.3, deskWoodMat);
  addBox(group, 0.6, 1.4, 0.5, 7.6, 0, 3.8, metalMat);
  pushBox(5.9, 3.3, 1.8, 1.0);

  addBox(group, 0.8, 2.3, 0.7, 8.2, 0, -1.6, darkSlateMat);
  for (let i = 0; i < 6; i++) {
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, 0.03, 0.03),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x5ea88d : 0xc98a4b })
    );
    led.position.set(7.78, 0.6 + i * 0.28, -1.6);
    group.add(led);
  }

  addBox(group, 0.14, 2.35, 1.25, 8.85, 0, 0.2, metalMat);
  interactables.push({
    id: 'off_security_door',
    label: 'Security Operations Room',
    actionVerb: 'Enter Room',
    position: new THREE.Vector3(8.2, 1.15, 0.2),
    radius: 2.2,
    markerMesh: addInteractBeacon(group, 7.85, 0.025, 0.2, 0xc98a4b),
  });

  const charMaps = { fabricBump: textures.shirtFabricBump, skinMap: textures.skinAlbedo };

  const vikram = buildCharacter(VIKRAM_PALETTE, textures.contactShadowTex, charMaps);
  vikram.group.position.set(6.4, 0, -2.55);
  vikram.group.rotation.y = -0.35;
  group.add(vikram.group);
  interactables.push({
    id: 'npc_vikram',
    label: 'Vikram Deshmukh · Manager',
    actionVerb: 'Talk',
    position: new THREE.Vector3(6.4, 1.5, -2.55),
    radius: 2.25,
    isNpc: true,
  });

  const maya = buildCharacter(MAYA_PALETTE, textures.contactShadowTex, charMaps);
  maya.group.position.set(0.3, 0, 2.35);
  maya.group.rotation.y = -Math.PI * 0.3;
  group.add(maya.group);
  interactables.push({
    id: 'npc_maya',
    label: 'Maya Rao · Colleague',
    actionVerb: 'Talk',
    position: new THREE.Vector3(0.3, 1.5, 2.35),
    radius: 2.25,
    isNpc: true,
  });

  const rhea = buildCharacter(RHEA_PALETTE, textures.contactShadowTex, charMaps);
  rhea.group.position.set(5.4, 0, 2.15);
  rhea.group.rotation.y = -0.75;
  group.add(rhea.group);
  interactables.push({
    id: 'npc_rhea',
    label: 'Rhea Nair · HR',
    actionVerb: 'Talk',
    position: new THREE.Vector3(5.4, 1.5, 2.15),
    radius: 2.25,
    isNpc: true,
  });

  const guard = buildCharacter(GUARD_PALETTE, textures.contactShadowTex, charMaps);
  guard.group.position.set(-4.1, 0, -1.35);
  guard.group.rotation.y = -0.4;
  group.add(guard.group);
  interactables.push({
    id: 'npc_guard',
    label: 'H. Kulkarni · Security Officer',
    actionVerb: 'Talk',
    position: new THREE.Vector3(-4.1, 1.5, -1.35),
    radius: 2.4,
    isNpc: true,
  });

  return {
    group,
    bounds: { minX: -8.55, maxX: 8.55, minZ: -5.65, maxZ: 5.65 },
    colliders,
    interactables,
    npcs: { vikram, maya, rhea, guard },
    backgroundColor: 0x161b23,
    fogColor: 0x181d26,
    fogNear: 12,
    fogFar: 30,
  };
}

/* -------------------------------------------------------------------------- */
/* ENVIRONMENT C: BUILDING SECURITY ROOM                                      */
/* -------------------------------------------------------------------------- */
function buildSecurityRoom(textures: ProceduralTextureSet): BuiltLocation {
  const group = new THREE.Group();
  const colliders: AABB[] = [];
  const interactables: WorldInteractable[] = [];
  const pushBox = (cx: number, cz: number, w: number, d: number) => {
    colliders.push({ minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2 });
  };

  const floorMat = new THREE.MeshStandardMaterial({ map: textures.concreteAlbedo, roughness: 0.72, metalness: 0.12 });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x2a2f36, roughness: 0.85 });
  const deskMat = new THREE.MeshStandardMaterial({ color: 0x1f2228, roughness: 0.45, metalness: 0.35 });
  const rackMat = new THREE.MeshStandardMaterial({ color: 0x191d22, roughness: 0.38, metalness: 0.62 });

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 7.2), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(8.2, 7.2),
    new THREE.MeshStandardMaterial({ color: 0x1d2026, roughness: 0.95 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = 3.0;
  group.add(ceiling);

  addBox(group, 8.2, 3.0, 0.22, 0, 0, -3.6, wallMat, false, true);
  addBox(group, 8.2, 3.0, 0.22, 0, 0, 3.6, wallMat, false, true);
  addBox(group, 0.22, 3.0, 7.2, -4.1, 0, 0, wallMat, false, true);
  addBox(group, 0.22, 3.0, 7.2, 4.1, 0, 0, wallMat, false, true);

  const hemi = new THREE.HemisphereLight(0x5b768c, 0x1b1e24, 0.48);
  group.add(hemi);

  const overhead = new THREE.PointLight(0xd9d2c4, 3.8, 9, 1.5);
  overhead.position.set(0, 2.7, 0.5);
  group.add(overhead);

  const monitorGlow = new THREE.PointLight(0x6398b8, 6.2, 7, 1.4);
  monitorGlow.position.set(0, 1.5, -2.0);
  group.add(monitorGlow);

  addBox(group, 4.6, 0.78, 1.0, 0, 0, -2.55, deskMat);
  pushBox(0, -2.55, 4.8, 1.25);

  const labels = [
    ['CAM-01 LOBBY', '#98d6b8'],
    ['CAM-02 4F CORRIDOR', '#e2b16e'],
    ['CAM-03 POD 4B-12', '#90bcd8'],
    ['CAM-04 ELEVATOR', '#98d6b8'],
    ['ACCESS LOGS', '#cf7b7b'],
    ['STATUS: ARCHIVE', '#90bcd8'],
  ] as const;

  labels.forEach(([label, color], idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const mx = (col - 1) * 1.18;
    const my = 1.05 + row * 0.68;
    const mz = -2.8 + Math.abs(col - 1) * 0.14;
    const frame = addBox(group, 1.06, 0.6, 0.08, mx, my, mz, rackMat);
    frame.rotation.y = (col - 1) * -0.18;
    const tex = textures.cctvFeedTex(label, color);
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.96, 0.5),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    screen.position.set(mx, my + 0.3, mz + 0.044);
    screen.rotation.y = (col - 1) * -0.18;
    group.add(screen);
  });

  interactables.push({
    id: 'sec_cctv_console',
    label: 'CCTV Playback Console 02',
    actionVerb: 'Inspect Footage',
    position: new THREE.Vector3(0, 1.25, -1.95),
    radius: 2.5,
    markerMesh: addInteractBeacon(group, 0, 0.025, -1.45, 0x7ba5cf),
  });

  addBox(group, 0.85, 0.76, 1.9, -3.3, 0, -0.3, deskMat);
  pushBox(-3.3, -0.3, 1.0, 2.0);
  addBox(group, 0.34, 0.07, 0.42, -3.2, 0.76, -0.3, new THREE.MeshStandardMaterial({ color: 0x5c3636, roughness: 0.75 }));
  interactables.push({
    id: 'sec_log_binder',
    label: 'Security Log Binder',
    actionVerb: 'Read Logs',
    position: new THREE.Vector3(-3.0, 0.9, -0.3),
    radius: 2.1,
  });

  addBox(group, 0.85, 0.76, 1.9, 3.3, 0, -0.3, deskMat);
  pushBox(3.3, -0.3, 1.0, 2.0);
  addBox(group, 0.36, 0.05, 0.4, 3.2, 0.76, -0.25, new THREE.MeshStandardMaterial({ color: 0xc2b9a8, roughness: 0.85 }));
  interactables.push({
    id: 'sec_visitor_reg',
    label: 'Visitor Register',
    actionVerb: 'Inspect Register',
    position: new THREE.Vector3(3.0, 0.9, -0.25),
    radius: 2.1,
  });

  addBox(group, 0.85, 2.25, 0.85, 3.25, 0, 2.3, rackMat);
  pushBox(3.25, 2.3, 1.0, 1.0);

  addBox(group, 1.22, 2.35, 0.14, 0, 0, 3.5, rackMat);
  interactables.push({
    id: 'sec_exit_door',
    label: 'Exit to Corporate Office',
    actionVerb: 'Return to Office',
    position: new THREE.Vector3(0, 1.15, 3.1),
    radius: 2.1,
    markerMesh: addInteractBeacon(group, 0, 0.025, 2.95, 0xc98a4b),
  });

  return {
    group,
    bounds: { minX: -3.7, maxX: 3.7, minZ: -3.1, maxZ: 3.25 },
    colliders,
    interactables,
    npcs: {},
    backgroundColor: 0x0b0e12,
    fogColor: 0x0c1015,
    fogNear: 7,
    fogFar: 20,
  };
}
