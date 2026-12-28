import * as THREE from 'three';

export interface ArticulatedCharacter {
  group: THREE.Group;
  body: THREE.Group;
  chest: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  leftForearm: THREE.Group;
  rightArm: THREE.Group;
  rightForearm: THREE.Group;
  leftLeg: THREE.Group;
  leftShin: THREE.Group;
  rightLeg: THREE.Group;
  rightShin: THREE.Group;
  phoneProp?: THREE.Mesh;
}

export interface CharacterPalette {
  skin: number;
  hair: number;
  shirt: number;
  jacket: number;
  pants: number;
  shoes: number;
  accent?: number;
  hasGlasses?: boolean;
  hasBun?: boolean;
  hasBadge?: boolean;
  hasPhone?: boolean;
  hasStubble?: boolean;
}

export const ARIN_PALETTE: CharacterPalette = {
  skin: 0xb98562,
  hair: 0x181514,
  shirt: 0x454a52,
  jacket: 0x2a2e34, // Charcoal overshirt matching evidence photos
  pants: 0x1e2127,
  shoes: 0x3b2c22,
  accent: 0xb88652, // Leather strap wristwatch
  hasPhone: true,
  hasStubble: true,
};

export const VIKRAM_PALETTE: CharacterPalette = {
  skin: 0xaa7755,
  hair: 0x626468, // Silver-grey hair matching handover photo
  shirt: 0x2c3645,
  jacket: 0x1c2b40, // Navy blazer
  pants: 0x1d2128,
  shoes: 0x241d19,
  hasGlasses: true,
  hasBadge: true,
};

export const MAYA_PALETTE: CharacterPalette = {
  skin: 0xb7825e,
  hair: 0x1a1514,
  shirt: 0x2e2a2c,
  jacket: 0x5d2e35, // Muted burgundy cardigan matching handover photo
  pants: 0x21242b,
  shoes: 0x2c2524,
  hasBun: true,
  hasBadge: true,
};

export const RHEA_PALETTE: CharacterPalette = {
  skin: 0xc08c68,
  hair: 0x1c1716,
  shirt: 0x2a2f36,
  jacket: 0xc4beb3, // Crisp cream blazer
  pants: 0x262a31,
  shoes: 0x2c2623,
  hasBun: true,
  hasBadge: true,
};

export const GUARD_PALETTE: CharacterPalette = {
  skin: 0x9b6b4d,
  hair: 0x222020,
  shirt: 0x394557,
  jacket: 0x283240, // Security officer uniform
  pants: 0x1c2026,
  shoes: 0x16171a,
  accent: 0xc7a24e, // Brass badge
  hasBadge: true,
};

export interface CharacterMaterialMaps {
  fabricBump?: THREE.Texture;
  skinMap?: THREE.Texture;
}

/**
 * Helper to create a tapered anatomical limb via LatheGeometry pivoted at its top joint (y=0 downwards).
 */
function createLimbGeometry(radii: [number, number][], radialSegments = 16): THREE.LatheGeometry {
  const pts = radii.map(([r, y]) => new THREE.Vector2(r, y));
  return new THREE.LatheGeometry(pts, radialSegments);
}

/**
 * Builds a realistic, anatomically proportioned multi-part articulated human character
 * grounded cleanly at y = 0 (bottom-center pivot). Total height ~1.76m.
 */
export function buildCharacter(
  palette: CharacterPalette,
  contactShadowTex?: THREE.Texture,
  maps?: CharacterMaterialMaps
): ArticulatedCharacter {
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);

  // Ground contact shadow decal
  if (contactShadowTex) {
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(0.92, 0.92),
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.56,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.014;
    group.add(shadowPlane);
  }

  // Physically based realistic materials with distinct roughness & sheen variation
  const skinMat = new THREE.MeshPhysicalMaterial({
    color: palette.skin,
    map: maps?.skinMap,
    roughness: 0.58,
    metalness: 0.0,
    sheen: 0.14,
    sheenRoughness: 0.65,
    sheenColor: new THREE.Color(0xe6bfa0),
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: palette.hair,
    roughness: 0.52,
    metalness: 0.08,
  });
  const shirtMat = new THREE.MeshPhysicalMaterial({
    color: palette.shirt,
    roughness: 0.9,
    metalness: 0.0,
    bumpMap: maps?.fabricBump,
    bumpScale: 0.004,
    sheen: 0.25,
    sheenRoughness: 0.85,
  });
  const jacketMat = new THREE.MeshPhysicalMaterial({
    color: palette.jacket,
    roughness: 0.84,
    metalness: 0.02,
    bumpMap: maps?.fabricBump,
    bumpScale: 0.008,
    sheen: 0.32,
    sheenRoughness: 0.82,
    sheenColor: new THREE.Color(0x888d96),
  });
  const pantsMat = new THREE.MeshPhysicalMaterial({
    color: palette.pants,
    roughness: 0.88,
    metalness: 0.0,
    bumpMap: maps?.fabricBump,
    bumpScale: 0.006,
    sheen: 0.18,
    sheenRoughness: 0.88,
  });
  const leatherMat = new THREE.MeshStandardMaterial({
    color: palette.shoes,
    roughness: 0.36,
    metalness: 0.06,
  });
  const soleMat = new THREE.MeshStandardMaterial({
    color: 0xd0cac0,
    roughness: 0.72,
    metalness: 0.0,
  });
  const buttonMat = new THREE.MeshStandardMaterial({
    color: 0x17181c,
    roughness: 0.25,
    metalness: 0.35,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: palette.accent ?? 0xb88f54,
    roughness: 0.24,
    metalness: 0.88,
  });

  const shad = <T extends THREE.Mesh>(m: T): T => {
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  };

  /* ---------------- PELVIS / HIPS / BELT ---------------- */
  const pelvisGeo = createLimbGeometry(
    [
      [0.01, -0.09],
      [0.145, -0.08],
      [0.165, -0.01],
      [0.155, 0.075],
      [0.142, 0.12],
      [0.01, 0.125],
    ],
    20
  );
  pelvisGeo.scale(1.04, 1.0, 0.72);
  const pelvis = shad(new THREE.Mesh(pelvisGeo, pantsMat));
  pelvis.position.y = 0.89;
  body.add(pelvis);

  // Leather belt + brushed metal buckle
  const belt = shad(new THREE.Mesh(new THREE.CylinderGeometry(0.154, 0.158, 0.036, 22), leatherMat));
  belt.scale.set(1.04, 1, 0.72);
  belt.position.y = 0.99;
  body.add(belt);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.038, 0.014), brassMat);
  buckle.position.set(0, 0.99, 0.114);
  body.add(buckle);

  /* ---------------- CHEST / SPINE / OVERSHIRT ---------------- */
  const chest = new THREE.Group();
  chest.position.set(0, 1.0, 0);
  body.add(chest);

  // Sculpted torso profile (natural athletic taper from waist to broad shoulders)
  const torsoGeo = createLimbGeometry(
    [
      [0.01, 0.0],
      [0.142, 0.01],
      [0.148, 0.12],
      [0.165, 0.24],
      [0.195, 0.36],
      [0.198, 0.41],
      [0.145, 0.455],
      [0.075, 0.47],
      [0.01, 0.47],
    ],
    22
  );
  torsoGeo.scale(1.06, 1.0, 0.66);
  const innerShirt = shad(new THREE.Mesh(torsoGeo, shirtMat));
  chest.add(innerShirt);

  // Tailored open overshirt / jacket outer layer with subtle drape overhang
  // LatheGeometry uses x = r*sin(phi), z = r*cos(phi), so phi=0 faces forward (+Z)
  const jacketOpenGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.164, -0.065),
      new THREE.Vector2(0.158, 0.09),
      new THREE.Vector2(0.175, 0.23),
      new THREE.Vector2(0.208, 0.368),
      new THREE.Vector2(0.204, 0.425),
      new THREE.Vector2(0.142, 0.465),
      new THREE.Vector2(0.078, 0.475),
    ],
    22,
    0.26, // open gap centered at +Z
    Math.PI * 2 - 0.52
  );
  jacketOpenGeo.scale(1.06, 1.0, 0.68);
  const jacketShell = shad(new THREE.Mesh(jacketOpenGeo, jacketMat));
  chest.add(jacketShell);

  // Subtle folded overshirt collar band + lapels
  const collarCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.07, 0.45, 0.06),
    new THREE.Vector3(-0.09, 0.475, -0.01),
    new THREE.Vector3(0.0, 0.48, -0.08),
    new THREE.Vector3(0.09, 0.475, -0.01),
    new THREE.Vector3(0.07, 0.45, 0.06),
  ]);
  const collarMesh = shad(
    new THREE.Mesh(new THREE.TubeGeometry(collarCurve, 18, 0.022, 10, false), jacketMat)
  );
  chest.add(collarMesh);

  // Overshirt front placket edges + tiny buttons + left chest pocket flap
  [-0.056, 0.056].forEach((px, idx) => {
    const placket = shad(new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.46, 0.02), jacketMat));
    placket.position.set(px, 0.21, 0.118);
    placket.rotation.y = idx === 0 ? -0.18 : 0.18;
    chest.add(placket);
  });
  for (let b = 0; b < 4; b++) {
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.006, 8), buttonMat);
    btn.rotation.x = Math.PI / 2;
    btn.position.set(0.056, 0.06 + b * 0.098, 0.13);
    chest.add(btn);
  }
  const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.098, 0.014), jacketMat);
  pocket.position.set(-0.112, 0.305, 0.116);
  pocket.rotation.y = -0.18;
  chest.add(pocket);
  const pocketFlap = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.024, 0.018), jacketMat);
  pocketFlap.position.set(-0.112, 0.345, 0.118);
  pocketFlap.rotation.y = -0.18;
  chest.add(pocketFlap);

  // Optional ID lanyard badge
  if (palette.hasBadge) {
    const strapCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.06, 0.45, 0.06),
      new THREE.Vector3(0.02, 0.26, 0.145),
      new THREE.Vector3(0.06, 0.45, 0.06),
    ]);
    const strap = new THREE.Mesh(
      new THREE.TubeGeometry(strapCurve, 14, 0.006, 6, false),
      new THREE.MeshStandardMaterial({ color: palette.accent ?? 0x5c7f9e, roughness: 0.48, metalness: 0.22 })
    );
    chest.add(strap);
    const card = new THREE.Mesh(
      new THREE.BoxGeometry(0.058, 0.086, 0.008),
      new THREE.MeshStandardMaterial({ color: 0xe6e2da, roughness: 0.32 })
    );
    card.position.set(0.02, 0.205, 0.148);
    chest.add(card);
  }

  /* ---------------- NECK & SCULPTED HEAD ---------------- */
  const head = new THREE.Group();
  head.position.set(0, 0.47, 0);
  chest.add(head);

  const neckGeo = createLimbGeometry(
    [
      [0.066, -0.02],
      [0.056, 0.05],
      [0.054, 0.095],
      [0.058, 0.12],
    ],
    14
  );
  const neck = shad(new THREE.Mesh(neckGeo, skinMat));
  head.add(neck);

  // Contoured realistic head silhouette (tapered jaw/chin, cheekbones, cranium)
  const headGeo = createLimbGeometry(
    [
      [0.002, -0.015], // chin tip
      [0.048, 0.0],    // jawline
      [0.082, 0.04],   // lower cheek
      [0.096, 0.09],   // zygomatic arch
      [0.098, 0.145],  // temples
      [0.092, 0.195],  // forehead
      [0.068, 0.232],  // crown
      [0.002, 0.245],  // top
    ],
    22
  );
  headGeo.scale(0.95, 1.0, 1.09);
  const cranium = shad(new THREE.Mesh(headGeo, skinMat));
  cranium.position.set(0, 0.082, 0.006);
  head.add(cranium);

  // Subtle stubble / jawline contour tint
  if (palette.hasStubble) {
    const stubble = new THREE.Mesh(
      new THREE.SphereGeometry(0.086, 16, 10, 0, Math.PI * 2, Math.PI * 0.56, Math.PI * 0.36),
      new THREE.MeshStandardMaterial({
        color: 0x3b2c23,
        roughness: 0.92,
        transparent: true,
        opacity: 0.36,
      })
    );
    stubble.scale.set(0.94, 0.85, 1.05);
    stubble.position.set(0, 0.128, 0.024);
    head.add(stubble);
  }

  // Ears
  [-1, 1].forEach((s) => {
    const ear = shad(new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), skinMat));
    ear.scale.set(0.45, 1.15, 0.78);
    ear.position.set(s * 0.094, 0.188, -0.008);
    head.add(ear);
  });

  // Sculpted nose bridge & tip
  const nose = shad(new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.048, 8), skinMat));
  nose.rotation.x = Math.PI * 0.16;
  nose.scale.set(0.85, 1.0, 1.25);
  nose.position.set(0, 0.182, 0.106);
  head.add(nose);

  // Subtle brow ridge & dark eyebrows
  const browMat = new THREE.MeshStandardMaterial({ color: palette.hair, roughness: 0.78 });
  [-1, 1].forEach((s) => {
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.008, 0.012), browMat);
    brow.position.set(s * 0.034, 0.214, 0.096);
    brow.rotation.z = s * -0.08;
    head.add(brow);
  });

  // Realistic eyes (sclera + dark iris + subtle corneal glint)
  const scleraMat = new THREE.MeshStandardMaterial({ color: 0xedeae4, roughness: 0.18 });
  const irisMat = new THREE.MeshStandardMaterial({ color: 0x241913, roughness: 0.08, metalness: 0.12 });
  [-1, 1].forEach((s) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), scleraMat);
    eye.position.set(s * 0.033, 0.198, 0.092);
    head.add(eye);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 8, 8), irisMat);
    iris.position.set(s * 0.033, 0.198, 0.101);
    head.add(iris);
  });

  // Subtle lips line
  const lips = new THREE.Mesh(
    new THREE.BoxGeometry(0.042, 0.009, 0.014),
    new THREE.MeshStandardMaterial({ color: 0x8f5d4b, roughness: 0.55 })
  );
  lips.position.set(0, 0.136, 0.092);
  head.add(lips);

  // Layered realistic hair cap + side tapers + front textured wave
  const hairCap = shad(
    new THREE.Mesh(
      new THREE.SphereGeometry(0.104, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.56),
      hairMat
    )
  );
  hairCap.scale.set(0.99, 1.06, 1.12);
  hairCap.position.set(0, 0.222, -0.008);
  head.add(hairCap);

  // Back of head fuller hair volume
  const hairBack = shad(new THREE.Mesh(new THREE.SphereGeometry(0.096, 18, 14), hairMat));
  hairBack.scale.set(0.95, 0.92, 0.88);
  hairBack.position.set(0, 0.2, -0.046);
  head.add(hairBack);

  // Natural swept front fringe locks (adds lifelike silhouette from all angles)
  for (let i = -2; i <= 2; i++) {
    const lock = shad(new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), hairMat));
    lock.scale.set(1.05, 0.72, 1.35);
    lock.position.set(i * 0.028, 0.278 - Math.abs(i) * 0.008, 0.056 - Math.abs(i) * 0.01);
    lock.rotation.x = 0.25;
    lock.rotation.z = i * -0.14;
    head.add(lock);
  }

  // Side hair / subtle sideburns
  [-1, 1].forEach((s) => {
    const sideHair = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.072, 0.05), hairMat);
    sideHair.position.set(s * 0.088, 0.2, -0.005);
    head.add(sideHair);
  });

  if (palette.hasBun) {
    const bun = shad(new THREE.Mesh(new THREE.SphereGeometry(0.054, 14, 12), hairMat));
    bun.position.set(0, 0.195, -0.125);
    head.add(bun);
  }

  if (palette.hasGlasses) {
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x26282d, metalness: 0.85, roughness: 0.22 });
    [-1, 1].forEach((s) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0032, 6, 16), frameMat);
      ring.position.set(s * 0.033, 0.198, 0.112);
      head.add(ring);
    });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.004, 0.004), frameMat);
    bridge.position.set(0, 0.2, 0.114);
    head.add(bridge);
  }

  /* ---------------- ARMS WITH ARTICULATED ELBOWS & HANDS ---------------- */
  const makeArm = (side: number) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.218, 0.405, 0);
    chest.add(shoulder);

    // Rounded deltoid cap
    const deltoid = shad(new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 12), jacketMat));
    deltoid.scale.set(0.92, 1.05, 0.95);
    shoulder.add(deltoid);

    const upperArmGeo = createLimbGeometry(
      [
        [0.044, -0.28],
        [0.048, -0.18],
        [0.054, -0.04],
        [0.048, 0.01],
      ],
      14
    );
    const upper = shad(new THREE.Mesh(upperArmGeo, jacketMat));
    shoulder.add(upper);

    // Elbow pivot
    const forearm = new THREE.Group();
    forearm.position.set(0, -0.28, 0);
    shoulder.add(forearm);

    const forearmGeo = createLimbGeometry(
      [
        [0.034, -0.26],
        [0.038, -0.17],
        [0.044, -0.02],
        [0.041, 0.015],
      ],
      14
    );
    const lower = shad(new THREE.Mesh(forearmGeo, jacketMat));
    forearm.add(lower);

    // Overshirt cuff ring
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.037, 0.038, 12), jacketMat);
    cuff.position.y = -0.245;
    forearm.add(cuff);

    // Wristwatch on left wrist
    if (side === -1 && palette.accent) {
      const watchStrap = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.018, 12), leatherMat);
      watchStrap.position.y = -0.272;
      forearm.add(watchStrap);
      const watchDial = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.008, 14), brassMat);
      watchDial.rotation.z = Math.PI / 2;
      watchDial.position.set(-0.035, -0.272, 0.004);
      forearm.add(watchDial);
    }

    // Articulated Hand (palm + fingers + thumb silhouette)
    const hand = new THREE.Group();
    hand.position.set(0, -0.285, 0);
    const palm = shad(new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.068, 0.064), skinMat));
    palm.position.y = -0.028;
    hand.add(palm);
    const fingers = shad(new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.056, 0.058), skinMat));
    fingers.position.set(side * -0.004, -0.08, 0.004);
    fingers.rotation.z = side * 0.12;
    hand.add(fingers);
    const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.036, 0.018), skinMat);
    thumb.position.set(side * -0.01, -0.042, 0.036);
    thumb.rotation.x = 0.45;
    hand.add(thumb);
    forearm.add(hand);

    return { shoulder, forearm };
  };

  const left = makeArm(-1);
  const right = makeArm(1);

  // Smartphone prop in Arin's right hand (visible when checking device)
  let phoneProp: THREE.Mesh | undefined;
  if (palette.hasPhone) {
    phoneProp = new THREE.Mesh(
      new THREE.BoxGeometry(0.072, 0.146, 0.009),
      new THREE.MeshStandardMaterial({
        color: 0x151820,
        roughness: 0.16,
        metalness: 0.72,
        emissive: 0x4d7198,
        emissiveIntensity: 0.65,
      })
    );
    phoneProp.position.set(-0.02, -0.32, 0.06);
    phoneProp.rotation.set(-0.75, 0.15, 0.1);
    phoneProp.visible = false;
    right.forearm.add(phoneProp);
  }

  /* ---------------- LEGS WITH ARTICULATED KNEES & REALISTIC SHOES ---------------- */
  const makeLeg = (side: number) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.095, 0.87, 0);
    body.add(hip);

    const thighGeo = createLimbGeometry(
      [
        [0.056, -0.43],
        [0.066, -0.25],
        [0.08, -0.04],
        [0.074, 0.02],
      ],
      16
    );
    const thigh = shad(new THREE.Mesh(thighGeo, pantsMat));
    hip.add(thigh);

    // Knee pivot
    const shin = new THREE.Group();
    shin.position.set(0, -0.43, 0);
    hip.add(shin);

    const shinGeo = createLimbGeometry(
      [
        [0.041, -0.37],
        [0.05, -0.18],
        [0.056, -0.03],
        [0.054, 0.015],
      ],
      16
    );
    const calf = shad(new THREE.Mesh(shinGeo, pantsMat));
    shin.add(calf);

    // Detailed leather sneaker/derby shoe grounded precisely at y = -0.44 (world y = 0.00)
    const shoeGroup = new THREE.Group();
    shoeGroup.position.set(0, -0.44, 0.035);
    const sole = shad(new THREE.Mesh(new THREE.BoxGeometry(0.096, 0.022, 0.238), soleMat));
    sole.position.y = 0.011;
    shoeGroup.add(sole);
    const upper = shad(new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.056, 0.21), leatherMat));
    upper.position.set(0, 0.046, -0.006);
    shoeGroup.add(upper);
    const toeCap = shad(new THREE.Mesh(new THREE.SphereGeometry(0.046, 12, 8), leatherMat));
    toeCap.scale.set(0.98, 0.56, 1.15);
    toeCap.position.set(0, 0.038, 0.095);
    shoeGroup.add(toeCap);
    shin.add(shoeGroup);

    return { hip, shin };
  };

  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  return {
    group,
    body,
    chest,
    head,
    leftArm: left.shoulder,
    leftForearm: left.forearm,
    rightArm: right.shoulder,
    rightForearm: right.forearm,
    leftLeg: leftLeg.hip,
    leftShin: leftLeg.shin,
    rightLeg: rightLeg.hip,
    rightShin: rightLeg.shin,
    phoneProp,
  };
}

/**
 * Smooth natural human animation controller:
 * - Relaxed breathing idle with subtle weight shift & head scan
 * - Realistic walk/sprint cycle with knee bend, elbow flex, hip sway & shoulder counter-twist
 * - Turning lean anticipation
 * - Brief interaction reach gesture (interactAmount 0..1)
 * - Natural smartphone inspection pose
 */
export function updateCharacterAnimation(
  char: ArticulatedCharacter,
  dt: number,
  time: number,
  speedNorm: number,
  sprinting: boolean,
  checkingPhone: boolean,
  phaseOffset = 0,
  turnVelocity = 0,
  interactAmount = 0
): void {
  const moving = speedNorm > 0.05;
  const freq = sprinting ? 10.6 : 7.0;
  const strideAmp = moving ? (sprinting ? 0.56 : 0.36) * Math.min(1, speedNorm) : 0;
  const cycle = Math.sin(time * freq + phaseOffset);
  const cycleOpp = Math.sin(time * freq + Math.PI + phaseOffset);
  const damp = (cur: number, target: number, lambda: number) =>
    THREE.MathUtils.damp(cur, target, lambda, dt);

  // Hips & Legs
  char.leftLeg.rotation.x = damp(char.leftLeg.rotation.x, cycle * strideAmp, 12);
  char.rightLeg.rotation.x = damp(char.rightLeg.rotation.x, cycleOpp * strideAmp, 12);

  // Natural knee bend during forward swing & push-off
  const leftKneeBend = moving ? Math.max(0, -Math.cos(time * freq + phaseOffset)) * (sprinting ? 0.85 : 0.48) : 0.025;
  const rightKneeBend = moving ? Math.max(0, -Math.cos(time * freq + Math.PI + phaseOffset)) * (sprinting ? 0.85 : 0.48) : 0.025;
  char.leftShin.rotation.x = damp(char.leftShin.rotation.x, leftKneeBend, 14);
  char.rightShin.rotation.x = damp(char.rightShin.rotation.x, rightKneeBend, 14);

  // Subtle vertical stride bob & idle breathing shift
  const bob = moving
    ? Math.abs(cycle) * (sprinting ? 0.044 : 0.024)
    : Math.sin(time * 1.65 + phaseOffset) * 0.005;
  char.body.position.y = damp(char.body.position.y, bob, 14);

  // Subtle hip roll + shoulder counter-rotation + turning lean
  const leanTarget = THREE.MathUtils.clamp(-turnVelocity * 0.09, -0.14, 0.14);
  char.body.rotation.z = damp(char.body.rotation.z, leanTarget + (moving ? cycle * 0.024 : 0), 8);
  char.chest.rotation.y = damp(char.chest.rotation.y, moving ? cycleOpp * 0.085 : 0, 10);
  char.chest.rotation.x = damp(
    char.chest.rotation.x,
    moving ? (sprinting ? 0.12 : 0.045) : interactAmount * 0.14 + Math.sin(time * 1.65 + phaseOffset) * 0.012,
    9
  );
  // Subtle chest breath expansion
  const breath = 1 + Math.sin(time * 1.65 + phaseOffset) * 0.009;
  char.chest.scale.set(breath, 1, breath);

  // Left arm & elbow natural swing
  char.leftArm.rotation.x = damp(char.leftArm.rotation.x, cycleOpp * strideAmp * 0.72 + (moving ? 0 : 0.03), 11);
  char.leftArm.rotation.z = damp(char.leftArm.rotation.z, moving ? -0.06 : -0.08, 10);
  char.leftForearm.rotation.x = damp(
    char.leftForearm.rotation.x,
    moving ? -(sprinting ? 0.95 : 0.34 + Math.max(0, cycleOpp) * 0.25) : -0.16,
    12
  );

  // Right arm: phone check > interaction reach > natural walk/idle
  if (checkingPhone) {
    char.rightArm.rotation.x = damp(char.rightArm.rotation.x, -0.45, 10);
    char.rightArm.rotation.z = damp(char.rightArm.rotation.z, 0.18, 10);
    char.rightForearm.rotation.x = damp(char.rightForearm.rotation.x, -1.18, 10);
    if (char.phoneProp) char.phoneProp.visible = true;
  } else if (interactAmount > 0.01) {
    char.rightArm.rotation.x = damp(char.rightArm.rotation.x, -0.78 * interactAmount, 14);
    char.rightArm.rotation.z = damp(char.rightArm.rotation.z, 0.08, 14);
    char.rightForearm.rotation.x = damp(char.rightForearm.rotation.x, -0.42 * interactAmount, 14);
    if (char.phoneProp) char.phoneProp.visible = false;
  } else {
    char.rightArm.rotation.x = damp(char.rightArm.rotation.x, cycle * strideAmp * 0.72 + (moving ? 0 : 0.03), 11);
    char.rightArm.rotation.z = damp(char.rightArm.rotation.z, moving ? 0.06 : 0.08, 10);
    char.rightForearm.rotation.x = damp(
      char.rightForearm.rotation.x,
      moving ? -(sprinting ? 0.95 : 0.34 + Math.max(0, cycle) * 0.25) : -0.16,
      12
    );
    if (char.phoneProp) char.phoneProp.visible = false;
  }

  // Natural subtle head scan
  const headYaw = moving ? 0 : Math.sin(time * 0.65 + phaseOffset) * 0.13;
  const headPitch = checkingPhone ? 0.28 : interactAmount * 0.14;
  char.head.rotation.y = damp(char.head.rotation.y, headYaw, 5);
  char.head.rotation.x = damp(char.head.rotation.x, headPitch, 6);
}
