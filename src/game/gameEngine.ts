import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { useGameStore } from './store';
import { createProceduralTextures } from './proceduralTextures';
import { ARIN_PALETTE, buildCharacter, updateCharacterAnimation } from './characterBuilder';
import { AABB, buildAllLocations, BuiltLocation } from './worldBuilder';
import { audioManager } from './audioManager';
import { LocationId } from './types';

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

// Pre-allocated math helpers (zero GC inside render loop)
const _camDesired = new THREE.Vector3();
const _camTarget = new THREE.Vector3();
const _projVec = new THREE.Vector3();
const _moveDir = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);

const PLAYER_RADIUS = 0.36;

export class ThrillerGameEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private isSoftwareGl: boolean;
  private textures: ReturnType<typeof createProceduralTextures>;
  private locations: Record<LocationId, BuiltLocation>;
  private activeLocationId: LocationId = 'apartment';
  private player: ReturnType<typeof buildCharacter>;

  // Simulation state
  private playerPos = new THREE.Vector3(0, 0, 2.2);
  private playerYaw = Math.PI;
  private lastPlayerYaw = Math.PI;
  private camYaw = Math.PI;
  private camPitch = 0.16;
  private camCurrentPos = new THREE.Vector3(0.42, 1.85, 4.4);
  private camCurrentLook = new THREE.Vector3(0, 1.38, 0.5);
  private clock = new THREE.Clock();
  private elapsed = 0;
  private stepTimer = 0;
  private snapshotTimer = 0;
  private interactTimer = 0;
  private lastPromptKey = '';
  private activeInteractableId: string | null = null;
  private anomalyApplied = false;

  // Input state
  private heldKeys = new Set<string>();
  private isDragging = false;
  private lastMouseX = 0;
  private lastMouseY = 0;

  // Loop management
  private frameId = 0;
  private disposed = false;

  constructor(container: HTMLElement) {
    this.container = container;
    this.isSoftwareGl = detectSoftwareWebGL();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);

    container.appendChild(this.renderer.domElement);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';

    // Scene & Camera
    this.scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(
      44,
      (container.clientWidth || window.innerWidth) / Math.max(1, container.clientHeight || window.innerHeight),
      0.1,
      65
    );

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createProceduralTextures(maxAniso);
    this.locations = buildAllLocations(this.textures);

    // Mount all locations, show only active
    (Object.keys(this.locations) as LocationId[]).forEach((locId) => {
      const built = this.locations[locId];
      built.group.visible = locId === this.activeLocationId;
      this.scene.add(built.group);
    });
    this.applyLocationAtmosphere(this.activeLocationId);

    // Protagonist Arin Mehra (sculpted realistic rig with fabric & skin maps)
    this.player = buildCharacter(ARIN_PALETTE, this.textures.contactShadowTex, {
      fabricBump: this.textures.shirtFabricBump,
      skinMap: this.textures.skinAlbedo,
    });
    this.player.group.position.copy(this.playerPos);
    this.player.group.rotation.y = this.playerYaw;
    this.scene.add(this.player.group);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.startLoop();
  }

  private applyLocationAtmosphere(locId: LocationId): void {
    const loc = this.locations[locId];
    this.scene.background = new THREE.Color(loc.backgroundColor);
    this.scene.fog = new THREE.Fog(loc.fogColor, loc.fogNear, loc.fogFar);
  }

  private switchLocation(locId: LocationId, pos: [number, number, number], yaw: number): void {
    this.locations[this.activeLocationId].group.visible = false;
    this.activeLocationId = locId;
    this.locations[locId].group.visible = true;
    this.applyLocationAtmosphere(locId);

    this.playerPos.set(pos[0], pos[1], pos[2]);
    this.playerYaw = yaw;
    this.camYaw = yaw;
    this.player.group.position.copy(this.playerPos);
    this.player.group.rotation.y = this.playerYaw;

    // Reset camera behind Arin's right shoulder smoothly so no jarring fly-through
    const fwdX = -Math.sin(this.camYaw);
    const fwdZ = -Math.cos(this.camYaw);
    const rightX = Math.cos(this.camYaw);
    const rightZ = -Math.sin(this.camYaw);
    this.camCurrentPos.set(
      this.playerPos.x - fwdX * 2.25 + rightX * 0.44,
      this.playerPos.y + 1.82,
      this.playerPos.z - fwdZ * 2.25 + rightZ * 0.44
    );
    this.camCurrentLook.set(this.playerPos.x + fwdX * 1.4, 1.42, this.playerPos.z + fwdZ * 1.4);
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    this.renderer.domElement.addEventListener('mousedown', this.onMouseDown);
    window.addEventListener('mouseup', this.onMouseUp);
    window.addEventListener('mousemove', this.onMouseMove);
    this.renderer.domElement.addEventListener('webglcontextlost', this.onContextLost);
  }

  private onContextLost = (e: Event): void => {
    e.preventDefault();
  };

  private onResize = (): void => {
    const w = this.container.clientWidth || window.innerWidth;
    const h = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private onBlur = (): void => {
    this.heldKeys.clear();
    this.isDragging = false;
  };

  private onMouseDown = (e: MouseEvent): void => {
    if (useGameStore.getState().mode !== 'playing') return;
    audioManager.unlock();
    this.isDragging = true;
    this.lastMouseX = e.clientX;
    this.lastMouseY = e.clientY;
  };

  private onMouseUp = (): void => {
    this.isDragging = false;
  };

  private onMouseMove = (e: MouseEvent): void => {
    const store = useGameStore.getState();
    if (store.mode !== 'playing' || store.journalOpen || store.settingsOpen) return;
    if (!this.isDragging) return;
    const dx = e.clientX - this.lastMouseX;
    const dy = e.clientY - this.lastMouseY;
    this.lastMouseX = e.clientX;
    this.lastMouseY = e.clientY;
    const sens = 0.0052 * store.settings.mouseSensitivity;
    this.camYaw -= dx * sens;
    this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * sens, -0.05, 0.72);
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    const code = e.code;
    const store = useGameStore.getState();

    // Prevent browser scroll on navigation keys
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(code)) {
      e.preventDefault();
    }

    if (store.mode === 'title') {
      if (code === 'Enter' || code === 'Space') {
        store.startNewGame();
      }
      return;
    }

    if (e.repeat) return;

    if (code === 'Escape') {
      if (store.settingsOpen) {
        store.setSettingsOpen(false);
      } else if (store.creditsOpen) {
        store.setCreditsOpen(false);
      } else if (store.journalOpen) {
        store.closeJournal();
      } else if (store.mode === 'playing') {
        store.setMode('paused');
      } else if (store.mode === 'paused') {
        store.closeOverlayToPlay();
      } else if (
        store.mode === 'digital' ||
        store.mode === 'inspect' ||
        store.mode === 'dialogue' ||
        store.mode === 'cctv'
      ) {
        store.closeOverlayToPlay();
      }
      return;
    }

    if (code === 'KeyJ') {
      if (store.mode === 'playing' || store.mode === 'digital' || store.mode === 'complete') {
        if (store.journalOpen) store.closeJournal();
        else store.openJournal();
      }
      return;
    }

    if (code === 'Tab') {
      if (store.mode === 'playing') {
        store.openDigital('email');
      } else if (store.mode === 'digital') {
        store.closeOverlayToPlay();
      }
      return;
    }

    if ((code === 'KeyE' || code === 'Space') && store.mode === 'playing' && !store.journalOpen && !store.settingsOpen) {
      if (this.activeInteractableId) {
        this.interactTimer = 0.55;
        store.interactWithObject(this.activeInteractableId);
        this.heldKeys.clear();
      }
      return;
    }

    this.heldKeys.add(code);
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.heldKeys.delete(e.code);
  };

  private resolveCollisions(pos: THREE.Vector3, loc: BuiltLocation): void {
    // Clamp inside outer walls
    pos.x = THREE.MathUtils.clamp(pos.x, loc.bounds.minX, loc.bounds.maxX);
    pos.z = THREE.MathUtils.clamp(pos.z, loc.bounds.minZ, loc.bounds.maxZ);

    // Circle vs AABB push-out
    for (let i = 0; i < loc.colliders.length; i++) {
      const box: AABB = loc.colliders[i];
      const closestX = THREE.MathUtils.clamp(pos.x, box.minX, box.maxX);
      const closestZ = THREE.MathUtils.clamp(pos.z, box.minZ, box.maxZ);
      const dx = pos.x - closestX;
      const dz = pos.z - closestZ;
      const distSq = dx * dx + dz * dz;
      if (distSq < PLAYER_RADIUS * PLAYER_RADIUS) {
        const dist = Math.sqrt(distSq);
        if (dist > 0.0001) {
          const push = PLAYER_RADIUS - dist;
          pos.x += (dx / dist) * push;
          pos.z += (dz / dist) * push;
        } else {
          // Inside box edge fallback: push along shallowest axis
          const dLeft = Math.abs(pos.x - box.minX);
          const dRight = Math.abs(box.maxX - pos.x);
          const dTop = Math.abs(pos.z - box.minZ);
          const dBot = Math.abs(box.maxZ - pos.z);
          const m = Math.min(dLeft, dRight, dTop, dBot);
          if (m === dLeft) pos.x = box.minX - PLAYER_RADIUS;
          else if (m === dRight) pos.x = box.maxX + PLAYER_RADIUS;
          else if (m === dTop) pos.z = box.minZ - PLAYER_RADIUS;
          else pos.z = box.maxZ + PLAYER_RADIUS;
        }
      }
    }
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private startLoop(): void {
    this.clock.start();
    const tick = () => {
      if (this.disposed) return;
      const rawDt = this.clock.getDelta();
      const dt = Math.min(rawDt, 0.05);
      this.elapsed += dt;

      this.update(dt);
      this.renderer.render(this.scene, this.camera);

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };
    tick();
  }

  private update(dt: number): void {
    const store = useGameStore.getState();

    // Handle pending teleports triggered by doors/save load
    if (store.pendingLocationTeleport) {
      const tp = store.pendingLocationTeleport;
      this.switchLocation(tp.location, tp.pos, tp.yaw);
      store.clearPendingTeleport();
    }

    // Apply subtle apartment anomalies once Scene 5 activates
    if (store.apartmentAnomalyTriggered !== this.anomalyApplied) {
      this.anomalyApplied = store.apartmentAnomalyTriggered;
      this.locations.apartment.applyAnomaly?.(this.anomalyApplied);
    }

    const loc = this.locations[this.activeLocationId];

    // Animate NPCs subtly in office
    if (this.activeLocationId === 'office') {
      if (loc.npcs.vikram) updateCharacterAnimation(loc.npcs.vikram, dt, this.elapsed, 0, false, false, 0.4);
      if (loc.npcs.maya) updateCharacterAnimation(loc.npcs.maya, dt, this.elapsed, 0, false, false, 1.9);
      if (loc.npcs.rhea) updateCharacterAnimation(loc.npcs.rhea, dt, this.elapsed, 0, false, false, 3.1);
      if (loc.npcs.guard) updateCharacterAnimation(loc.npcs.guard, dt, this.elapsed, 0, false, false, 4.7);
    }

    // Animate floor interactable beacons subtly
    for (let i = 0; i < loc.interactables.length; i++) {
      const item = loc.interactables[i];
      if (item.markerMesh) {
        const pulse = 1 + Math.sin(this.elapsed * 2.1 + i) * 0.1;
        item.markerMesh.scale.set(pulse, pulse, 1);
      }
    }

    // Mode-specific camera choreography & movement
    if (store.mode === 'title') {
      // Atmospheric slow live-world pan inside Arin's warm evening apartment
      const panAngle = Math.sin(this.elapsed * 0.14) * 0.36;
      _camDesired.set(1.6 + Math.sin(this.elapsed * 0.11) * 1.4, 1.95, 2.5 + Math.cos(this.elapsed * 0.09) * 0.8);
      _camTarget.set(-2.2 + panAngle * 1.8, 1.25, -1.8);
      this.camera.position.lerp(_camDesired, 1 - Math.exp(-2.5 * dt));
      this.camCurrentLook.lerp(_camTarget, 1 - Math.exp(-2.5 * dt));
      this.camera.lookAt(this.camCurrentLook);
      updateCharacterAnimation(this.player, dt, this.elapsed, 0, false, true, 0);
      this.player.group.position.set(-2.8, 0, -0.7);
      this.player.group.rotation.y = -Math.PI * 0.65;
      return;
    }

    if (store.mode === 'intro') {
      // Slow dolly-in toward Arin near the glowing laptop
      _camDesired.set(-1.3, 1.65, 1.1);
      _camTarget.set(-4.0, 1.05, -1.5);
      this.camCurrentPos.lerp(_camDesired, 1 - Math.exp(-1.4 * dt));
      this.camCurrentLook.lerp(_camTarget, 1 - Math.exp(-1.8 * dt));
      this.camera.position.copy(this.camCurrentPos);
      this.camera.lookAt(this.camCurrentLook);
      this.player.group.position.set(-2.8, 0, -1.25);
      this.player.group.rotation.y = -Math.PI * 0.55;
      updateCharacterAnimation(this.player, dt, this.elapsed, 0, false, false, 0);
      return;
    }

    if (store.mode === 'ending' || store.mode === 'complete') {
      // Tense slow pull-back from Arin holding smartphone by the night window
      const pull = 1.9 + Math.sin(this.elapsed * 0.18) * 0.25;
      _camDesired.set(this.playerPos.x + pull * 0.85, 1.72, this.playerPos.z + pull);
      _camTarget.set(this.playerPos.x - 0.35, 1.38, this.playerPos.z - 0.5);
      this.camCurrentPos.lerp(_camDesired, 1 - Math.exp(-1.6 * dt));
      this.camCurrentLook.lerp(_camTarget, 1 - Math.exp(-1.6 * dt));
      this.camera.position.copy(this.camCurrentPos);
      this.camera.lookAt(this.camCurrentLook);
      updateCharacterAnimation(this.player, dt, this.elapsed, 0, false, true, 0);
      return;
    }

    // Active third-person movement only during 'playing' with no blocking modal
    const canMove = store.mode === 'playing' && !store.journalOpen && !store.settingsOpen && !store.creditsOpen;
    let speedNorm = 0;
    const sprinting = this.heldKeys.has('ShiftLeft') || this.heldKeys.has('ShiftRight');

    if (canMove) {
      let inputF = 0;
      let inputR = 0;
      if (this.heldKeys.has('KeyW') || this.heldKeys.has('ArrowUp')) inputF += 1;
      if (this.heldKeys.has('KeyS') || this.heldKeys.has('ArrowDown')) inputF -= 1;
      if (this.heldKeys.has('KeyD') || this.heldKeys.has('ArrowRight')) inputR += 1;
      if (this.heldKeys.has('KeyA') || this.heldKeys.has('ArrowLeft')) inputR -= 1;

      // Subtle Q/E-free camera rotate with left/right only when holding nothing? Better: Q rotates cam left if desired
      if (this.heldKeys.has('KeyQ')) this.camYaw += 1.8 * dt;

      if (inputF !== 0 || inputR !== 0) {
        _forward.set(-Math.sin(this.camYaw), 0, -Math.cos(this.camYaw)).normalize();
        _right.crossVectors(_forward, _up).normalize();
        _moveDir.set(0, 0, 0);
        _moveDir.addScaledVector(_forward, inputF);
        _moveDir.addScaledVector(_right, inputR);
        if (_moveDir.lengthSq() > 0.001) {
          _moveDir.normalize();
          const speed = sprinting ? 4.35 : 2.65;
          this.playerPos.addScaledVector(_moveDir, speed * dt);
          this.resolveCollisions(this.playerPos, loc);

          // Rotate Arin smoothly toward movement direction
          const targetYaw = Math.atan2(_moveDir.x, _moveDir.z);
          let diff = targetYaw - this.playerYaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          this.playerYaw += diff * (1 - Math.exp(-12 * dt));
          speedNorm = 1;

          // Footstep audio sync
          this.stepTimer += dt * (sprinting ? 1.55 : 1.0);
          if (this.stepTimer >= 0.44) {
            this.stepTimer = 0;
            audioManager.playFootstep(this.activeLocationId, sprinting);
          }
        }
      } else {
        this.stepTimer = 0.25;
      }

      // Periodically sync snapshot for SaveManager
      this.snapshotTimer += dt;
      if (this.snapshotTimer > 1.2) {
        this.snapshotTimer = 0;
        store.setPlayerSnapshot(
          [this.playerPos.x, this.playerPos.y, this.playerPos.z],
          this.playerYaw
        );
      }
    }

    this.player.group.position.copy(this.playerPos);
    this.player.group.rotation.y = this.playerYaw;

    // Turning velocity for subtle upper-body lean anticipation
    let yawDelta = this.playerYaw - this.lastPlayerYaw;
    while (yawDelta > Math.PI) yawDelta -= Math.PI * 2;
    while (yawDelta < -Math.PI) yawDelta += Math.PI * 2;
    const turnVelocity = dt > 0.0001 ? yawDelta / dt : 0;
    this.lastPlayerYaw = this.playerYaw;

    // Brief interaction reach animation decay
    if (this.interactTimer > 0) this.interactTimer = Math.max(0, this.interactTimer - dt);
    const interactAmount = this.interactTimer > 0 ? Math.sin((this.interactTimer / 0.55) * Math.PI) : 0;

    const holdingPhone = store.mode === 'digital' || store.mode === 'call_vikram';
    updateCharacterAnimation(
      this.player,
      dt,
      this.elapsed,
      speedNorm,
      sprinting,
      holdingPhone,
      0,
      turnVelocity,
      interactAmount
    );

    // Cinematic Over-the-Shoulder Third-Person Camera
    const camDist = this.activeLocationId === 'security' ? 1.95 : 2.28;
    const shoulderOffset = this.activeLocationId === 'security' ? 0.36 : 0.44;
    const horizDist = Math.cos(this.camPitch) * camDist;
    const vertHeight = 1.56 + Math.sin(this.camPitch) * camDist * 0.72;

    // Subtle organic breathing micro-sway
    const swayX = Math.sin(this.elapsed * 0.85) * 0.014;
    const swayY = Math.cos(this.elapsed * 1.15) * 0.012;

    // Camera right & forward vectors on XZ plane relative to camYaw
    const fwdX = -Math.sin(this.camYaw);
    const fwdZ = -Math.cos(this.camYaw);
    const rightX = Math.cos(this.camYaw);
    const rightZ = -Math.sin(this.camYaw);

    _camDesired.set(
      this.playerPos.x - fwdX * horizDist + rightX * shoulderOffset + swayX,
      THREE.MathUtils.clamp(vertHeight + swayY, 1.25, 2.55),
      this.playerPos.z - fwdZ * horizDist + rightZ * shoulderOffset
    );

    // Keep camera inside room bounds so walls never occlude Arin
    _camDesired.x = THREE.MathUtils.clamp(_camDesired.x, loc.bounds.minX + 0.16, loc.bounds.maxX - 0.16);
    _camDesired.z = THREE.MathUtils.clamp(_camDesired.z, loc.bounds.minZ + 0.16, loc.bounds.maxZ - 0.16);

    // Look ahead past Arin's right shoulder for true thriller cinema framing
    _camTarget.set(
      this.playerPos.x + fwdX * 1.65 + rightX * (shoulderOffset * 0.55),
      1.44 + Math.sin(this.camPitch) * -0.45,
      this.playerPos.z + fwdZ * 1.65 + rightZ * (shoulderOffset * 0.55)
    );

    // Subtle dramatic framing when talking to an NPC
    if (store.mode === 'dialogue' && store.activeNpcId) {
      const npcChar = loc.npcs[store.activeNpcId];
      if (npcChar) {
        _camTarget.set(
          (this.playerPos.x + npcChar.group.position.x) * 0.5,
          1.48,
          (this.playerPos.z + npcChar.group.position.z) * 0.5
        );
      }
    }

    const camLambda = 8.2;
    this.camCurrentPos.x = THREE.MathUtils.damp(this.camCurrentPos.x, _camDesired.x, camLambda, dt);
    this.camCurrentPos.y = THREE.MathUtils.damp(this.camCurrentPos.y, _camDesired.y, camLambda, dt);
    this.camCurrentPos.z = THREE.MathUtils.damp(this.camCurrentPos.z, _camDesired.z, camLambda, dt);
    this.camCurrentLook.x = THREE.MathUtils.damp(this.camCurrentLook.x, _camTarget.x, camLambda + 2, dt);
    this.camCurrentLook.y = THREE.MathUtils.damp(this.camCurrentLook.y, _camTarget.y, camLambda + 2, dt);
    this.camCurrentLook.z = THREE.MathUtils.damp(this.camCurrentLook.z, _camTarget.z, camLambda + 2, dt);

    this.camera.position.copy(this.camCurrentPos);
    this.camera.lookAt(this.camCurrentLook);

    // Proximity interaction scan & 2D prompt projection
    if (canMove) {
      let bestId: string | null = null;
      let bestDist = Infinity;
      let bestItem = null as (typeof loc.interactables)[number] | null;

      for (let i = 0; i < loc.interactables.length; i++) {
        const item = loc.interactables[i];
        const dx = this.playerPos.x - item.position.x;
        const dz = this.playerPos.z - item.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist <= item.radius && dist < bestDist) {
          bestDist = dist;
          bestId = item.id;
          bestItem = item;
        }
      }

      this.activeInteractableId = bestId;
      if (bestItem) {
        _projVec.copy(bestItem.position);
        _projVec.y += 0.35;
        _projVec.project(this.camera);
        const visible = _projVec.z < 1 && _projVec.z > -1;
        const w = this.container.clientWidth || window.innerWidth;
        const h = this.container.clientHeight || window.innerHeight;
        const sx = Math.round((_projVec.x * 0.5 + 0.5) * w);
        const sy = Math.round((-_projVec.y * 0.5 + 0.5) * h);
        const clampedX = Math.max(96, Math.min(w - 96, sx));
        const clampedY = Math.max(72, Math.min(h - 90, sy));
        const key = `${bestItem.id}:${clampedX}:${clampedY}:${visible}`;
        if (key !== this.lastPromptKey) {
          this.lastPromptKey = key;
          store.setInteractPrompt({
            id: bestItem.id,
            label: bestItem.label,
            actionVerb: bestItem.actionVerb,
            screenX: clampedX,
            screenY: clampedY,
            visible,
            isNpc: bestItem.isNpc,
          });
        }
      } else if (this.lastPromptKey !== '') {
        this.lastPromptKey = '';
        store.setInteractPrompt(null);
      }
    } else if (this.lastPromptKey !== '') {
      this.lastPromptKey = '';
      this.activeInteractableId = null;
      store.setInteractPrompt(null);
    }
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    window.removeEventListener('mouseup', this.onMouseUp);
    window.removeEventListener('mousemove', this.onMouseMove);
    this.renderer.domElement.removeEventListener('mousedown', this.onMouseDown);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.onContextLost);

    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        if (Array.isArray(mesh.material)) mesh.material.forEach((m) => m.dispose());
        else mesh.material?.dispose();
      }
    });
    this.textures.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
