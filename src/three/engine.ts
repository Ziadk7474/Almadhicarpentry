// @ts-nocheck
/* Al Madhi Carpentry: light-weight 3D pallet view.
   - Builds any pallet from a Spec (block or stringer, any counts and sizes).
   - Draws only when something changes: no render loop while the view is still.
   - Lower pixel ratio and cheaper materials on low-end phones.
   - Two nails on every top joint; they lift with the top deck in the exploded view. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, HemisphereLight, DirectionalLight, Group, Mesh, BoxGeometry,
  MeshStandardMaterial, MeshLambertMaterial, MeshBasicMaterial, PlaneGeometry, CylinderGeometry, InstancedMesh,
  Object3D, CanvasTexture, SRGBColorSpace, RepeatWrapping, ACESFilmicToneMapping, Vector3, Vector2, Raycaster, PMREMGenerator, Matrix4
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { build, type Spec, type Layer } from '../lib/spec';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const MM = 0.001;

export const lowEnd = () => {
  const n = navigator as any;
  return (n.deviceMemory && n.deviceMemory <= 4) || (n.hardwareConcurrency && n.hardwareConcurrency <= 4) || n.connection?.saveData;
};

/* ---------- wood textures, drawn once on a canvas ---------- */
function rng(seed) { return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
function grain(seed, small, tint) {
  const W = small ? 512 : 1024, H = W / 4, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'), r = rng(seed), k = W / 1024;
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, tint[0]); g.addColorStop(.5, tint[1]); g.addColorStop(1, tint[0]);
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 64; i++) {
    const y0 = r() * H, amp = (2 + r() * 6) * k, f = (0.002 + r() * 0.004) / k, ph = r() * 6.28, dark = r() < 0.35;
    x.strokeStyle = dark ? `rgba(160,112,58,${0.16 + r() * 0.22})` : `rgba(196,150,92,${0.08 + r() * 0.12})`;
    x.lineWidth = (0.6 + r() * 2) * k; x.beginPath();
    for (let px = 0; px <= W; px += 8 * k) { const py = y0 + Math.sin(px * f + ph) * amp; px ? x.lineTo(px, py) : x.moveTo(px, py); }
    x.stroke();
  }
  for (let q = 0; q < 2; q++) {
    if (r() < 0.45) continue;
    const kx = (80 + r() * 860) * k, ky = (40 + r() * 170) * k, rx = (6 + r() * 7) * k, ry = rx * (0.55 + r() * 0.3);
    for (let i = 5; i >= 0; i--) { x.fillStyle = `rgba(${120 + i * 12},${80 + i * 10},${40 + i * 8},${0.12 + (5 - i) * 0.07})`; x.beginPath(); x.ellipse(kx, ky, rx + i * 5 * k, ry + i * 3.5 * k, 0, 0, 7); x.fill(); }
  }
  for (let i = 0; i < 2200 * k; i++) { x.fillStyle = `rgba(120,85,45,${r() * 0.05})`; x.fillRect(r() * W, r() * H, 1 + r() * 3, 1); }
  return c;
}
function endGrain(seed) {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S;
  const x = c.getContext('2d'), r = rng(seed);
  x.fillStyle = '#d6b07a'; x.fillRect(0, 0, S, S);
  const cx = -S * (0.2 + r() * 0.8), cy = S * (0.3 + r() * 0.9);
  for (let rad = 10; rad < S * 2.4; rad += 5 + r() * 7) { x.strokeStyle = `rgba(150,104,52,${0.15 + r() * 0.2})`; x.lineWidth = 1 + r() * 1.6; x.beginPath(); x.arc(cx, cy, rad, 0, 7); x.stroke(); }
  for (let i = 0; i < 1400; i++) { x.fillStyle = `rgba(110,75,40,${r() * 0.09})`; x.fillRect(r() * S, r() * S, 1.5, 1.5); }
  return c;
}
function shadowCanvas() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 4, 64, 64, 64);
  g.addColorStop(0, 'rgba(60,40,20,.42)'); g.addColorStop(.55, 'rgba(60,40,20,.2)'); g.addColorStop(1, 'rgba(60,40,20,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c;
}
function tex(canvas) { const t = new CanvasTexture(canvas); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 4; return t; }

/* box with real-world UVs so the grain is never stretched; grain runs along `ax` */
function boardGeo(sx, sy, sz, ax, seed) {
  const g = new BoxGeometry(sx, sy, sz), p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  const r = rng(seed), ou = r() * 7, ov = r() * 3;
  for (let i = 0; i < p.count; i++) {
    const X = p.getX(i) / MM, Y = p.getY(i) / MM, Z = p.getZ(i) / MM, nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i));
    let u, v, end = false;
    if (nx > .5) { if (ax === 'x') { end = true; u = Z; v = Y; } else { u = Z; v = Y; } }
    else if (ny > .5) { if (ax === 'x') { u = X; v = Z; } else { u = Z; v = X; } }
    else { if (ax === 'z') { end = true; u = X; v = Y; } else { u = X; v = Y; } }
    if (end) uv.setXY(i, u / 220 + ou, v / 220 + ov); else uv.setXY(i, u / 1000 + ou, v / 250 + ov);
  }
  return g;
}

export interface Rect { x: number; y: number; w: number; h: number }
export interface ViewOpts { frame: (w: number, h: number, e: number) => Rect; onFrame?: () => void; interactive?: boolean; az?: number; pol?: number }

export class PalletView {
  constructor(canvas: HTMLCanvasElement, o: ViewOpts) {
    this.cv = canvas; this.o = o; this.low = lowEnd();
    this.az = o.az ?? 0.62; this.pol = o.pol ?? 1.06; this.azT = this.az; this.polT = this.pol;
    this.zoom = 1; this.zoomT = 1; this.e = 0; this.eT = 0; this.intro = 1; this.introT = 1;
    this.dist = 0; this.raf = 0; this.dirty = true; this.alive = true;
    const r = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'default', preserveDrawingBuffer: false });
    r.setPixelRatio(Math.min(devicePixelRatio || 1, this.low ? 1 : 1.75));
    r.outputColorSpace = SRGBColorSpace; r.toneMapping = ACESFilmicToneMapping; r.toneMappingExposure = 1.02;
    this.r = r;
    const sc = new Scene(); this.scene = sc;
    this.cam = new PerspectiveCamera(22, 1, 0.05, 60);
    if (o.dark) {
      sc.add(new HemisphereLight(0xffe2c2, 0x2a160c, this.low ? 1.3 : 0.85));
      const key = new DirectionalLight(0xffdcb0, this.low ? 2.1 : 1.9); key.position.set(2.2, 4, 2.6); sc.add(key);
      const rim = new DirectionalLight(0xff9a50, 1.5); rim.position.set(-1.5, 1.8, -3.2); sc.add(rim);
      const fill = new DirectionalLight(0xff7a3a, 0.45); fill.position.set(-3, 0.8, 1.5); sc.add(fill);
    } else {
      sc.add(new HemisphereLight(0xfffaf1, 0xd9ccb8, this.low ? 1.5 : 1.05));
      const key = new DirectionalLight(0xfff3e0, this.low ? 1.7 : 1.5); key.position.set(2.2, 4, 2.6); sc.add(key);
      const fill = new DirectionalLight(0xeef2ff, 0.45); fill.position.set(-3, 1.6, -1.5); sc.add(fill);
    }
    if (!this.low) { const pm = new PMREMGenerator(r); sc.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; sc.environmentIntensity = o.dark ? 0.22 : 0.32; pm.dispose(); }
    const Mat = this.low ? MeshLambertMaterial : MeshStandardMaterial;
    const tints = [['#ead0a0', '#e2c38d'], ['#e6c894', '#dcbb82'], ['#eed6aa', '#e5c995']];
    this.side = tints.map((t, i) => new Mat({ map: tex(grain(977 * (i + 1), this.low, t)), ...(this.low ? {} : { roughness: 0.82, metalness: 0 }) }));
    this.ends = [1, 2].map(i => new Mat({ map: tex(endGrain(331 * i)), ...(this.low ? {} : { roughness: 0.9, metalness: 0 }) }));
    this.nailMat = new MeshStandardMaterial({ color: 0x6f7377, metalness: 0.75, roughness: 0.38 });
    this.shadow = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: new CanvasTexture(shadowCanvas()), transparent: true, depthWrite: false }));
    this.shadow.rotation.x = -Math.PI / 2; this.shadow.position.y = 0.0005; sc.add(this.shadow);
    this.root = new Group(); sc.add(this.root);
    this.groups = {}; this.v = new Vector3();
    this.resize(); this.ro = new ResizeObserver(() => { this.resize(); this.invalidate(); }); this.ro.observe(canvas);
    if (o.interactive) this.bindPointer();
  }

  setSpec(spec: Spec) {
    for (const k in this.groups) { this.groups[k].traverse(m => { if (m.geometry) m.geometry.dispose(); }); this.root.remove(this.groups[k]); }
    const built = build(spec); const { parts, nails, spec: s } = built; this.s = s; this.built = built; this.groups = {};
    const G = l => this.groups[l] || (this.groups[l] = this.root.add(new Group()) && this.root.children[this.root.children.length - 1]);
    this.lm = {}; this.pm = [];
    const LM = l => this.lm[l] || (this.lm[l] = { side: this.side.map(m => m.clone()), ends: this.ends.map(m => m.clone()) });
    parts.forEach((p, i) => {
      const ax = p.sx >= p.sz ? 'x' : 'z', L = LM(p.layer);
      const side = L.side[(i * 7 + 3) % 3], end = L.ends[i % 2];
      const mats = ax === 'x' ? [end, end, side, side, side, side] : [side, side, side, side, end, end];
      const m = new Mesh(boardGeo(p.sx * MM, p.sy * MM, p.sz * MM, ax, 101 + i * 37), mats);
      m.position.set(p.x * MM, p.y * MM, p.z * MM); G(p.layer).add(m);
      this.pm.push({ m, p, base: m.position.clone() });
    });
    /* nails: head plus shank, instanced, part of the top deck */
    const len = s.topT + (s.kind === 'block' ? s.crossT : 0) + 36;
    const head = new CylinderGeometry(0.0052, 0.0052, 0.0018, 12), shank = new CylinderGeometry(0.0019, 0.0013, len * MM, 6);
    this.nailM = this.nailMat.clone(); const ih = new InstancedMesh(head, this.nailM, nails.length), is = new InstancedMesh(shank, this.nailM, nails.length), d = new Object3D();
    nails.forEach((n, i) => {
      d.position.set(n.x * MM, n.y * MM + 0.0004, n.z * MM); d.updateMatrix(); ih.setMatrixAt(i, d.matrix);
      d.position.set(n.x * MM, (n.y - len / 2) * MM, n.z * MM); d.updateMatrix(); is.setMatrixAt(i, d.matrix);
    });
    ih.frustumCulled = false; is.frustumCulled = false;
    const top = G('top'); top.add(ih); top.add(is); this.nailShanks = is; this.nailHeads = ih; this.nailLen = len; this.nailList = nails;
    this.layers = Object.keys(this.groups);
    this.fw = {}; ['nails', ...this.layers].forEach(l => (this.fw[l] = 0)); this.dimW = 0;
    const span = Math.max(s.L, s.W);
    this.shadow.scale.set(s.L * MM * 1.35 + 0.12, s.W * MM * 1.35 + 0.12, 1);
    this.unit = span * 0.16;
    this.applyExplode(); this.invalidate();
  }

  /* how far each layer lifts at explode amount e (0..1), in mm */
  lift(l: Layer, e: number) {
    const u = this.unit || 190, blk = this.s?.kind === 'block';
    const order = blk ? { bottom: 0, block: 1, cross: 2, top: 3 } : { bottom: 0, stringer: 1.4, top: 2.8 };
    const k = order[l] ?? 0; if (!k) return 0;
    const start = blk ? { block: .3, cross: .15, top: 0 }[l] : { stringer: .25, top: 0 }[l];
    return k * u * ss(start, start + .55, e);
  }
  setFocus(l) { this.focus = l || null; this.invalidate(); }
  applyFocus() {
    let moving = false;
    const step = (a, b) => { const d = b - a; if (Math.abs(d) < 0.002) return b; moving = true; return a + d * 0.09; };
    this.dimW = step(this.dimW || 0, this.focus ? 1 : 0);
    for (const l in this.fw) this.fw[l] = step(this.fw[l], this.focus === l ? 1 : 0);
    const tint = (mats, w) => mats.forEach(m => {
      const c = 1 - this.dimW * (this.o.dark ? 0.62 : 0.26) * (1 - w);
      m.color.setRGB(c, c, c);
      if (m.emissive) { const k = this.o.dark ? 0.32 : 0.2; m.emissive.setRGB(0.5 * w * k, 0.22 * w * k, 0.06 * w * k); }
    });
    for (const l in this.lm) tint([...this.lm[l].side, ...this.lm[l].ends], this.fw[l]);
    if (this.nailHeads && this.intro >= 1 && Math.abs((this.nailUp || 0) - this.fw.nails) > 0.001) {
      this.nailUp = this.fw.nails; const up = this.nailUp * 0.075, d = new Object3D();
      this.nailList.forEach((n, i) => {
        d.position.set(n.x * MM, n.y * MM + 0.0004 + up, n.z * MM); d.updateMatrix(); this.nailHeads.setMatrixAt(i, d.matrix);
        d.position.set(n.x * MM, (n.y - this.nailLen / 2) * MM + up, n.z * MM); d.updateMatrix(); this.nailShanks.setMatrixAt(i, d.matrix);
      });
      this.nailHeads.instanceMatrix.needsUpdate = true; this.nailShanks.instanceMatrix.needsUpdate = true;
    }
    if (this.nailM) { const w = this.fw.nails, c = 1 - this.dimW * 0.6 * (1 - w); this.nailM.color.setRGB(0.44 * c + 0.5 * w, 0.45 * c + 0.2 * w, 0.47 * c); this.nailM.emissive.setRGB(1.0 * w, 0.42 * w, 0.1 * w); }
    return moving;
  }
  applyExplode() {
    const e = this.e;
    for (const l of this.layers || []) {
      const g = this.groups[l];
      g.position.y = (this.lift(l, e) + 34 * (this.fw?.[l] || 0) * e) * MM;
    }
  }
  /* opening: the pallet is built piece by piece, the way it is done in the yard.
     bottom boards slide in, blocks drop on, cross boards slide over, top boards slide in one by one, nails tap in. */
  build(t) {
    const s = this.s, L = s.L * MM, W = s.W * MM;
    const eo = k => 1 - Math.pow(1 - k, 3), back = k => { const c = 1.6; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
    const K = (start, dur) => clamp((t - start) / dur, 0, 1);
    const idx = {}; let done = true;
    const order = s.kind === 'block' ? { bottom: 0, block: 0.38, cross: 0.92, stringer: 0.38, top: 1.32 } : { bottom: 0, stringer: 0.4, top: 1.05 };
    for (const it of this.pm) {
      const l = it.p.layer, i = (idx[l] = (idx[l] ?? -1) + 1), st = order[l] + i * (l === 'block' ? 0.05 : 0.085);
      const k = K(st, l === 'block' ? 0.42 : 0.55); if (k < 1) done = false;
      it.m.visible = k > 0;
      const m = it.m.position.copy(it.base);
      if (l === 'block') m.y += (1 - back(k)) * 0.22;
      else if (l === 'top') m.z += (1 - eo(k)) * W * 0.42;
      else if (l === 'cross' || l === 'stringer') m.x += (1 - eo(k)) * L * 0.38;
      else m.x -= (1 - eo(k)) * L * 0.38;
    }
    const nStart = order.top + (s.topN - 1) * 0.085 + 0.45, d = new Object3D();
    this.nailList.forEach((n, i) => {
      const k = K(nStart + Math.floor(i / 2) * 0.022, 0.2); if (k < 1) done = false;
      const up = (1 - eo(k)) * 0.07 + (k === 0 ? 10 : 0);
      d.position.set(n.x * MM, n.y * MM + 0.0004 + up, n.z * MM); d.updateMatrix(); this.nailHeads.setMatrixAt(i, d.matrix);
      d.position.set(n.x * MM, (n.y - this.nailLen / 2) * MM + up, n.z * MM); d.updateMatrix(); this.nailShanks.setMatrixAt(i, d.matrix);
    });
    this.nailHeads.instanceMatrix.needsUpdate = true; this.nailShanks.instanceMatrix.needsUpdate = true;
    return done;
  }
  height() { return (this.s ? this.s.H + this.lift('top', this.e) : 150) * MM; }

  setExplode(e: number, now = false) { this.eT = clamp(e, 0, 1); if (now) this.e = this.eT; this.invalidate(); }
  setAngle(az: number, pol: number, now = false) { this.azT = az; this.polT = clamp(pol, 0.15, 1.45); if (now) { this.az = this.azT; this.pol = this.polT; } this.invalidate(); }
  playIntro() { this.intro = 0; this.introStart = performance.now(); this.build(0); this.invalidate(); }
  playSpin(dur = 3600) { this.spinIn = { t0: performance.now(), dur }; this.e = this.eT = 1; this.introAz = 0; this.invalidate(); }
  endSpin() { if (!this.spinIn) return; this.spinIn = null; this.az += this.introAz || 0; this.introAz = 0; this.eT = 0; this.invalidate(); }
  get spinning() { return !!this.spinIn; }
  reset() { this.azT = this.o.az ?? 0.62; this.polT = this.o.pol ?? 1.06; this.zoomT = 1; this.invalidate(); }

  resize() {
    const w = this.cv.clientWidth || 1, h = this.cv.clientHeight || 1;
    this.r.setSize(w, h, false); this.cam.aspect = w / h; this.W = w; this.H = h;
  }
  invalidate() { this.dirty = true; if (!this.raf && this.alive) this.raf = requestAnimationFrame(this.tick); }
  tick = () => {
    this.raf = 0; if (!this.alive) return;
    const k = 0.085; let moving = false;
    const step = (a, b, kk = k) => { const d = b - a; if (Math.abs(d) < 1e-4) return b; moving = true; return a + d * kk; };
    this.az = step(this.az, this.azT); this.pol = step(this.pol, this.polT); this.zoom = step(this.zoom, this.zoomT);
    this.e = step(this.e, this.eT, 0.075);
    if (this.intro < 1) { const t = (performance.now() - this.introStart) / 1000; if (this.build(t)) this.intro = 1; moving = true; }
    if (this.spinIn) {
      const t = clamp((performance.now() - this.spinIn.t0) / this.spinIn.dur, 0, 1), io = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      this.introAz = 0;
      this.e = this.eT = 1 - io;
      if (t >= 1) { this.spinIn = null; this.introAz = 0; this.o.onSpinEnd?.(); } else moving = true;
    }
    if (this.spin && this.o.dragOffset) { this.userAz = (this.userAz || 0) + this.spin; this.spin *= 0.94; if (Math.abs(this.spin) < 1e-4) this.spin = 0; moving = true; }
    else if (this.spin) { this.azT += this.spin; this.spin *= 0.92; if (Math.abs(this.spin) < 1e-4) this.spin = 0; moving = true; }
    if (this.fw && this.applyFocus()) moving = true;
    this.applyExplode(); this.place(); this.r.render(this.scene, this.cam);
    this.o.onFrame?.();
    this.dirty = false;
    if (moving) this.invalidate();
  };

  /* corners of the pallet in its current (exploded) state */
  /* a circle around the pallet footprint, at the floor and at the top: turning the pallet
     never changes how big it looks or where it sits on the screen */
  corners() {
    const s = this.s, R = Math.hypot(s.L, s.W) * MM / 2, h = this.height(), out = [];
    for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; for (const y of [0, h]) out.push(new Vector3(Math.cos(a) * R, y, Math.sin(a) * R)); }
    return out;
  }
  ndcBox(pts) {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) { this.v.copy(p).project(this.cam); x0 = Math.min(x0, this.v.x); x1 = Math.max(x1, this.v.x); y0 = Math.min(y0, this.v.y); y1 = Math.max(y1, this.v.y); }
    return { x0, x1, y0, y1 };
  }
  place() {
    if (!this.s) return;
    const W = this.W, H = this.H, rect = this.o.frame(W, H, this.e);
    const c = new Vector3(0, this.height() / 2, 0);
    const az = this.az + (this.introAz || 0) + (this.userAz || 0) * (this.userK ?? 1);
    this.azNow = az;
    const dir = new Vector3(Math.sin(this.pol) * Math.sin(az), Math.cos(this.pol), Math.sin(this.pol) * Math.cos(az));
    const pts = this.corners();
    this.cam.clearViewOffset(); this.cam.updateProjectionMatrix();
    let lo = 0.3, hi = 60;
    for (let i = 0; i < 22; i++) {
      const d = (lo + hi) / 2; this.cam.position.copy(c).addScaledVector(dir, d); this.cam.lookAt(c); this.cam.updateMatrixWorld();
      const b = this.ndcBox(pts);
      if ((b.x1 - b.x0) / 2 * W <= rect.w && (b.y1 - b.y0) / 2 * H <= rect.h) hi = d; else lo = d;
    }
    const d = hi / this.zoom; this.dist = d;
    this.cam.position.copy(c).addScaledVector(dir, d); this.cam.lookAt(c); this.cam.updateMatrixWorld();
    const b = this.ndcBox(pts);
    const cx = ((b.x0 + b.x1) / 2 + 1) / 2 * W, cy = (1 - (b.y0 + b.y1) / 2) / 2 * H;
    this.cam.setViewOffset(W, H, cx - (rect.x + rect.w / 2), cy - (rect.y + rect.h / 2), W, H);
    this.cam.updateProjectionMatrix();
  }

  /* screen position (css px) of a point given in mm, in the current exploded state of a layer */
  project(x, y, z, layer?: Layer) {
    const ly = layer ? this.lift(layer, this.e) : 0;
    this.v.set(x * MM, (y + ly) * MM, z * MM).project(this.cam);
    return { x: (this.v.x + 1) / 2 * this.W, y: (1 - this.v.y) / 2 * this.H, z: this.v.z };
  }
  /* the right-most visible point of a layer, used to attach its label */
  anchor(layer: Layer) {
    const g = this.groups[layer]; if (!g) return null;
    const s = this.s; let best = null;
    const items = this.built.parts.filter(p => p.layer === layer);
    for (const p of items) for (const a of [-1, 1]) for (const c of [-1, 1]) {
      const q = this.project(p.x + a * p.sx / 2, p.y, p.z + c * p.sz / 2, layer);
      if (!best || q.x > best.x) best = q;
    }
    return best;
  }
  /* a point on the part itself (centre of its visible face), for the part nearest the given screen side */
  partPoint(layer, side = 1) {
    const s = this.s; let best = null, bv = -1e9;
    const lift = (this.fw?.[layer] || 0) * 34 * this.e;
    if (layer === 'nails') {
      const len = s.topT + (s.kind === 'block' ? s.crossT : 0) + 36;
      for (const n of this.built.nails) { const q = this.project(n.x, n.y - len * 0.3 + (this.nailUp || 0) * 75, n.z, 'top'); const v = q.x * side - q.y * 0.2; if (v > bv) { bv = v; best = q; } }
      return best;
    }
    for (const p of this.built.parts) {
      if (p.layer !== layer) continue;
      const q = this.project(p.x, p.y + p.sy / 2 + lift, p.z, layer); const v = q.x * side - q.y * 0.2;
      if (v > bv) { bv = v; best = q; }
    }
    return best;
  }
  visiblePoint(layer, side = 1) {
    if (!this.ray) { this.ray = new Raycaster(); this.ndc = new Vector2(); }
    const targets = this.pm.map(it => it.m).concat(this.nailHeads ? [this.nailHeads, this.nailShanks] : []);
    const cands = [];
    const v = new Vector3();
    if (layer === 'nails') {
      const top = this.groups.top; if (!top) return null;
      const up = (this.nailUp || 0) * 75;
      for (let i = 0; i < this.nailList.length; i++) { const n = this.nailList[i]; v.set(n.x * MM, (n.y + 1 + up) * MM, n.z * MM); top.localToWorld(v); cands.push({ w: v.clone(), hit: o => o === this.nailHeads || o === this.nailShanks }); }
    } else {
      for (const it of this.pm) {
        if (it.p.layer !== layer || !it.m.visible) continue;
        const p = it.p, along = p.sx >= p.sz ? 'x' : 'z', hx = p.sx * MM / 2, hy = p.sy * MM / 2, hz = p.sz * MM / 2;
        const pts = [];
        if (p.layer === 'block') {
          for (const a of [-0.5, 0, 0.5]) for (const b of [-0.5, 0, 0.5]) pts.push([a * hx * 1.6, hy * 0.98, b * hz * 1.6]);
          for (const sgn of [-1, 1]) { pts.push([sgn * hx * 0.99, 0, 0], [0, 0, sgn * hz * 0.99]); }
        } else {
          for (let k = 0; k < 11; k++) { const t = -0.46 + (0.92 * k) / 10; for (const c of [-0.3, 0.3]) pts.push(along === 'x' ? [t * 2 * hx, hy * 0.98, c * hz] : [c * hx, hy * 0.98, t * 2 * hz]); }
        }
        for (const q of pts) { v.set(q[0], q[1], q[2]); it.m.localToWorld(v); cands.push({ w: v.clone(), hit: o => o === it.m }); }
      }
    }
    /* best-placed points first; the first one the camera can really see wins (usually after one or two tests) */
    const camPos = this.cam.position;
    const list = cands.map(c => { const q = c.w.clone().project(this.cam); return { c, q, x: (q.x + 1) / 2 * this.W, y: (1 - q.y) / 2 * this.H }; });
    list.forEach(o => (o.s = o.x * side - o.y * 0.15));
    list.sort((a, b) => b.s - a.s);
    for (let i = 0; i < list.length && i < 60; i++) {
      const o = list[i];
      this.ndc.set(o.q.x, o.q.y); this.ray.setFromCamera(this.ndc, this.cam);
      const hits = this.ray.intersectObjects(targets, false);
      if (hits.length && o.c.hit(hits[0].object) && Math.abs(hits[0].distance - o.c.w.distanceTo(camPos)) < 0.012) return { x: o.x, y: o.y };
    }
    return list.length ? { x: list[0].x, y: list[0].y } : null;
  }
  /* tip of the right-most nail, below the top deck */
  nailAnchor() {
    const { nails } = this.built, len = this.s.topT + (this.s.kind === 'block' ? this.s.crossT : 0) + 36; let best = null;
    for (const n of nails) { const q = this.project(n.x, n.y - len, n.z, 'top'); if (!best || q.x > best.x) best = q; }
    return best;
  }

  /* drag to turn (horizontal on touch, both on mouse), wheel or pinch to zoom */
  bindPointer() {
    const cv = this.cv, pts = new Map(); let lx = 0, ly = 0, pinch = 0, vx = 0;
    cv.addEventListener('pointerdown', e => { pts.set(e.pointerId, e); lx = e.clientX; ly = e.clientY; vx = 0; this.spin = 0; cv.setPointerCapture(e.pointerId); cv.classList.add('drag'); });
    cv.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, e);
      if (pts.size === 2) { const [a, b] = [...pts.values()]; const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (pinch) this.zoomT = clamp(this.zoomT * d / pinch, 0.6, 2.6); pinch = d; this.invalidate(); return; }
      const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
      vx = -dx * 0.0085;
      if (this.o.dragOffset) { this.userAz = (this.userAz || 0) + vx; this.endSpin(); } else { this.azT += vx; this.az = this.azT; }
      if (e.pointerType === 'mouse' && !this.o.dragOffset) { this.polT = clamp(this.polT - dy * 0.006, 0.2, 1.45); this.pol = this.polT; }
      this.invalidate();
    });
    const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = 0; if (!pts.size) { cv.classList.remove('drag'); if (Math.abs(vx) > 0.002) { this.spin = vx; this.invalidate(); } } };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', e => { if (!e.ctrlKey && !this.wheelZoom) return; e.preventDefault(); this.zoomT = clamp(this.zoomT * (e.deltaY > 0 ? 0.92 : 1.08), 0.6, 2.6); this.invalidate(); }, { passive: false });
  }
  zoomBy(f) { this.zoomT = clamp(this.zoomT * f, 0.6, 2.6); this.invalidate(); }

  /* render a clean picture at a fixed size and return it as a canvas */
  snapshot(w = 1600, h = 1100, rect?: Rect) {
    const pr = this.r.getPixelRatio(), W0 = this.W, H0 = this.H, frame = this.o.frame;
    this.r.setPixelRatio(1); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.W = w; this.H = h;
    this.o.frame = () => rect || { x: w * 0.08, y: h * 0.1, w: w * 0.84, h: h * 0.78 };
    const z = this.zoom; this.zoom = 1;
    this.place(); this.r.render(this.scene, this.cam);
    const out = document.createElement('canvas'); out.width = w; out.height = h; out.getContext('2d').drawImage(this.cv, 0, 0, w, h);
    this.zoom = z; this.o.frame = frame; this.r.setPixelRatio(pr); this.W = W0; this.H = H0; this.r.setSize(W0, H0, false); this.cam.aspect = W0 / H0;
    this.invalidate();
    return out;
  }

  dispose() {
    this.alive = false; cancelAnimationFrame(this.raf); this.ro.disconnect();
    this.scene.traverse(m => { m.geometry?.dispose?.(); });
    this.r.dispose();
  }
}
