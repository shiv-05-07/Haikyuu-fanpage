'use client';

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { getRetainedImage } from '@/lib/imagePreloader';

import './InfiniteMenu.css';

const VERTEX = `#version 300 es
in vec2 aCorner;
in vec4 aTile;
uniform vec4 uOrientation;
uniform mat4 uProjection;
uniform float uCamera;
uniform float uRadius;
uniform float uTileRadius;
uniform vec4 uSpin;
uniform float uStretch;
uniform float uShift;
out vec2 vUv;
out float vFront;
out float vItem;

vec3 rotate(vec4 q, vec3 v) {
  vec3 t = 2.0 * cross(q.xyz, v);
  return v + q.w * t + cross(q.xyz, t);
}

void main() {
  vec3 center = normalize(rotate(uOrientation, aTile.xyz));
  vec3 reference = abs(center.y) > 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(0.0, 1.0, 0.0);
  vec3 tangent = normalize(cross(reference, center));
  vec3 bitangent = cross(center, tangent);
  float front = max(center.z, 0.0);
  vec3 offset = (tangent * aCorner.x + bitangent * aCorner.y) * uTileRadius * mix(0.5, 1.0, front);
  vec3 motion = cross(uSpin.xyz, center);
  float sweep = length(motion);
  if (sweep > 0.0001) {
    vec3 direction = motion / sweep;
    float amount = min(0.9, uSpin.w * uStretch * 0.12) * sweep;
    offset += direction * dot(offset, direction) * amount;
  }
  vec3 world = normalize(center * uRadius + offset) * uRadius * (1.0 + 0.003 * center.z);
  gl_Position = uProjection * vec4(world.xy, world.z - uCamera, 1.0);
  gl_Position.y += uShift * gl_Position.w;
  vUv = aCorner;
  vFront = center.z;
  vItem = aTile.w;
}`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uAtlas;
uniform float uCells;
uniform float uInset;
uniform float uRoundness;
uniform float uGrayscale;
uniform float uDim;
uniform float uReveal;
uniform vec3 uPlaceholder;
uniform vec3 uTone;
in vec2 vUv;
in float vFront;
in float vItem;
out vec4 outColor;

void main() {
  float corner = clamp(uRoundness, 0.0, 1.0);
  vec2 q = abs(vUv) - (1.0 - corner);
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - corner;
  float aa = max(fwidth(d), 0.0001);
  float mask = 1.0 - smoothstep(-aa, aa, d);
  float alpha = mask * smoothstep(0.02, 0.4, vFront) * uReveal;
  if (alpha < 0.002) discard;
  vec2 cell = vec2(mod(vItem, uCells), floor(vItem / uCells));
  vec2 local = vec2(vUv.x, -vUv.y) * 0.5 + 0.5;
  vec4 sampled = texture(uAtlas, (cell + uInset + local * (1.0 - 2.0 * uInset)) / uCells);
  vec3 color = mix(uPlaceholder, sampled.rgb, sampled.a);
  float focus = smoothstep(0.93, 0.997, vFront);
  float gray = dot(color, vec3(0.2126, 0.7152, 0.0722));
  color = mix(color, vec3(gray), uGrayscale * (1.0 - focus));
  color = mix(color, uTone, uDim * (1.0 - focus));
  outColor = vec4(color * alpha, alpha);
}`;

const GRID = 12;
const RADIUS = 2;
const FOV = (30 * Math.PI) / 180;
const FRONT = [0, 0, 1];

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const normalize = v => {
  const length = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / length, v[1] / length, v[2] / length];
};
const quatMultiply = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]
];
const quatAxisAngle = (axis, angle) => {
  const s = Math.sin(angle / 2);
  return [axis[0] * s, axis[1] * s, axis[2] * s, Math.cos(angle / 2)];
};
const quatNormalize = q => {
  const length = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
  return [q[0] / length, q[1] / length, q[2] / length, q[3] / length];
};
const rotate = (q, v) => {
  const t = cross(q, v).map(value => value * 2);
  const u = cross(q, t);
  return [v[0] + q[3] * t[0] + u[0], v[1] + q[3] * t[1] + u[1], v[2] + q[3] * t[2] + u[2]];
};

const sphere = count => {
  const golden = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: count }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / count;
    const ring = Math.sqrt(1 - y * y);
    return [Math.cos(golden * i) * ring, y, Math.sin(golden * i) * ring];
  });
};

const luminance = hex => {
  const value = hex.replace('#', '');
  const full = value.length === 3 ? value.replace(/./g, c => c + c) : value.slice(0, 6);
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return 0;
  return (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
};

const compile = (gl, type, source) => {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
};

const ArrowIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M7 17L17 7M17 7H9M17 7V15"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const GESTURE_THRESHOLD_PX = 8;
const GESTURE_HORIZONTAL_RATIO = 1.25;
const GESTURE = {
  IDLE: 'IDLE',
  PENDING: 'PENDING',
  PAGE_SCROLL: 'PAGE_SCROLL',
  SPHERE_DRAG: 'SPHERE_DRAG',
};

const InfiniteMenu = forwardRef(({
  items = [],
   initialIndex = 0,
  count = 160,
  tileSize = 0.63,
  roundness = 0.2,
  zoom = 1.65,
  pullBack = 1,
  stretch = 0.6,
  inertia = 0.6,
  autoplay = 3,
  grayscale = true,
  dim = 0.5,
  intro = true,
  showInfo = true,
  renderInfo,
  theme = 'dark',
  accentColor,
  backgroundColor,
  paused = false,
  onActiveChange,
  onFocusCandidate,
  onItemClick,
  onMovementChange,
  onInteractionCancel,
  onWebGLError,
  className = '',
  style
}, ref) => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const resolvedInitialIndex = items.length
    ? ((Math.round(initialIndex) % items.length) + items.length) % items.length
    : 0;
  const [active, setActive] = useState(resolvedInitialIndex);
  const [moving, setMoving] = useState(true);
  const [layout, setLayout] = useState('side');
  const settings = {
    initialIndex: resolvedInitialIndex,
    count: clamp(Math.round(count), 6, 400),
    tileSize: clamp(tileSize, 0.2, 1.2),
    roundness: clamp(roundness, 0, 1),
    zoom: clamp(zoom, 0.2, 4),
    pullBack: clamp(pullBack, 0, 3),
    stretch: clamp(stretch, 0, 3),
    inertia: clamp(inertia, 0, 1),
    autoplay: Math.max(0, autoplay),
    grayscale,
    dim: clamp(dim, 0, 1),
    intro,
    showInfo,
    paused: Boolean(paused),
    theme: theme === 'light' ? 'light' : 'dark'
  };
  const settingsRef = useRef(settings);
  const itemsRef = useRef(items);
  const callbacksRef = useRef({
    onActiveChange,
    onFocusCandidate,
    onItemClick,
    onMovementChange,
    onInteractionCancel,
    onWebGLError
  });

  useEffect(() => {
    settingsRef.current = settings;
    itemsRef.current = items;
    callbacksRef.current = {
      onActiveChange,
      onFocusCandidate,
      onItemClick,
      onMovementChange,
      onInteractionCancel,
      onWebGLError
    };
  });

  useImperativeHandle(ref, () => ({
    getRoot: () => rootRef.current,
    getCanvas: () => canvasRef.current,
    getFrontTileDiameter: () => (engineRef.current?.getTilePx?.() || 130) * 2,
    beginExternalDrag: (pointerId, clientX, clientY, pointerType) =>
      engineRef.current?.beginExternalDrag?.(pointerId, clientX, clientY, pointerType),
    moveExternalDrag: (pointerId, clientX, clientY) =>
      engineRef.current?.moveExternalDrag?.(pointerId, clientX, clientY),
    endExternalDrag: (pointerId, clientX, clientY, cancelled) =>
      engineRef.current?.endExternalDrag?.(pointerId, clientX, clientY, cancelled),
    navigateDirection: (direction, pointerType) =>
      engineRef.current?.navigateDirection?.(direction, pointerType),
    navigateToItem: (itemIndex, pointerType, instant = false) =>
      engineRef.current?.navigateToItem?.(itemIndex, pointerType, instant),
    wake: () => engineRef.current?.wake?.()
  }), []);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    let gl = null;
    try {
      gl = canvas?.getContext('webgl2', {
        alpha: true,
        premultipliedAlpha: true,
        antialias: true,
        preserveDrawingBuffer: true,
      });
    } catch {
      gl = null;
    }
    if (!root || !canvas || !gl) {
      callbacksRef.current.onWebGLError?.();
      return undefined;
    }

    let program = null;
    let vertex = null;
    let fragment = null;
    let uniforms = {};
    let vao = null;
    let cornerBuffer = null;
    let indexBuffer = null;
    let tileBuffer = null;
    let atlasTexture = null;
    let maxTexSize = 4096;
    let contextLost = false;

    const corners = [];
    const indices = [];
    for (let y = 0; y <= GRID; y++) {
      for (let x = 0; x <= GRID; x++) corners.push((x / GRID) * 2 - 1, (y / GRID) * 2 - 1);
    }
    for (let y = 0; y < GRID; y++) {
      for (let x = 0; x < GRID; x++) {
        const i = y * (GRID + 1) + x;
        indices.push(i, i + 1, i + GRID + 1, i + 1, i + GRID + 2, i + GRID + 1);
      }
    }

    const initGLResources = () => {
      if (gl.isContextLost()) return false;
      vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
      fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
      program = gl.createProgram();
      if (!vertex || !fragment || !program) return false;
      gl.attachShader(program, vertex);
      gl.attachShader(program, fragment);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
      gl.useProgram(program);

      uniforms = {};
      for (const name of [
        'uOrientation',
        'uProjection',
        'uCamera',
        'uRadius',
        'uTileRadius',
        'uSpin',
        'uStretch',
        'uShift',
        'uAtlas',
        'uCells',
        'uInset',
        'uRoundness',
        'uGrayscale',
        'uDim',
        'uReveal',
        'uPlaceholder',
        'uTone'
      ]) {
        uniforms[name] = gl.getUniformLocation(program, name);
      }

      vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      cornerBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, cornerBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(corners), gl.STATIC_DRAW);
      const cornerLocation = gl.getAttribLocation(program, 'aCorner');
      gl.enableVertexAttribArray(cornerLocation);
      gl.vertexAttribPointer(cornerLocation, 2, gl.FLOAT, false, 0, 0);
      indexBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
      tileBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, tileBuffer);
      const tileLocation = gl.getAttribLocation(program, 'aTile');
      gl.enableVertexAttribArray(tileLocation);
      gl.vertexAttribPointer(tileLocation, 4, gl.FLOAT, false, 0, 0);
      gl.vertexAttribDivisor(tileLocation, 1);
      gl.bindVertexArray(null);

      atlasTexture = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, atlasTexture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
      gl.uniform1i(uniforms.uAtlas, 0);

      const reportedMax = gl.getParameter(gl.MAX_TEXTURE_SIZE);
      maxTexSize = clamp(typeof reportedMax === 'number' && reportedMax > 0 ? reportedMax : 2048, 512, 4096);
      return true;
    };

    if (!initGLResources()) {
      callbacksRef.current.onWebGLError?.();
      return undefined;
    }

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const atlas = {
      canvas: document.createElement('canvas'),
      cells: 1,
      cell: 512,
      request: 0,
      dirty: false,
      key: '',
      loaded: new Set(),
      failed: new Map()
    };
    const retryTimers = new Set();
    const isCrossOriginUrl = src => {
      if (!src) return false;
      try {
        return new URL(src, window.location.href).origin !== window.location.origin;
      } catch {
        return false;
      }
    };
    const clearRetryTimers = () => {
      retryTimers.forEach(id => window.clearTimeout(id));
      retryTimers.clear();
    };
    const drag = { active: false, id: -1, pointerType: 'mouse', x: 0, y: 0, dx: 0, dy: 0, moved: 0, start: 0 };
    const gesture = {
      state: GESTURE.IDLE,
      id: -1,
      pointerType: 'mouse',
      startX: 0,
      startY: 0,
      start: 0,
      captured: false
    };
    const activeTouchPointers = new Set();
    let lastPointerType = null;
    const state = {
      width: 1,
      height: 1,
      tiles: [],
      assign: [],
      count: 0,
      itemCount: 0,
      initializedOrientation: false,
      orientation: quatNormalize([0.08, -0.3, 0, 1]),
      axis: [0, 1, 0],
      speed: settingsRef.current.intro && !reduce ? 1.65 : 0,
      camera: 0,
      target: -1,
      front: 0,
      shown: -1,
      candidate: settingsRef.current.initialIndex,
      moving: true,
      reveal: 0,
      hovered: false,
      focused: false,
      idle: 0,
      settle: 0,
      tilePx: 0,
      layout: 'side',
      shift: 0,
      started: false
    };
    let raf = 0;
    let timer = 0;
    let last = 0;
    let visible = true;
    let alive = true;

    const layout = () => {
      const s = settingsRef.current;
      const items = Math.max(1, itemsRef.current.length);
      if (s.count === state.count && items === state.itemCount) return;
      const prevActiveItem =
        state.initializedOrientation && state.assign.length > 0
          ? (state.candidate >= 0 ? state.candidate : (state.assign[state.front] ?? 0)) % items
          : items > 0
            ? ((s.initialIndex % items) + items) % items
            : 0;
      state.count = s.count;
      state.itemCount = items;
      state.tiles = sphere(s.count);
      const usage = new Array(items).fill(0);
      state.assign = state.tiles.map(() => -1);
      state.tiles.forEach((tile, i) => {
        const near = state.tiles
          .map((other, j) => [j === i ? -2 : dot(tile, other), j])
          .sort((a, b) => b[0] - a[0])
          .slice(0, 6)
          .map(([, j]) => state.assign[j]);
        let pick = -1;
        for (let k = 0; k < items; k++) {
          const candidate = (i + k) % items;
          if (near.includes(candidate)) continue;
          if (pick < 0 || usage[candidate] < usage[pick]) pick = candidate;
        }
        if (pick < 0) pick = i % items;
        state.assign[i] = pick;
        usage[pick] += 1;
      });
      const data = new Float32Array(s.count * 4);
      state.tiles.forEach((tile, i) => data.set([tile[0], tile[1], tile[2], state.assign[i]], i * 4));
      if (!contextLost && !gl.isContextLost() && tileBuffer) {
        gl.bindBuffer(gl.ARRAY_BUFFER, tileBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      }

      const targetItem = items > 0 ? ((s.initialIndex % items) + items) % items : 0;
      if (!state.initializedOrientation) {
        let first = -1;
        let bestScore = -Infinity;
        state.tiles.forEach((tile, i) => {
          if (state.assign[i] !== targetItem) return;
          // Prefer a tile near the horizontal equator in the positive-Z hemisphere for balanced framing
          const score = tile[2] - 0.65 * Math.abs(tile[1]);
          if (score > bestScore) {
            bestScore = score;
            first = i;
          }
        });
        if (first < 0) first = 0;

        const targetVec = normalize(state.tiles[first]);
        const rotAxis = cross(targetVec, FRONT);
        const rotAxisLen = Math.hypot(rotAxis[0], rotAxis[1], rotAxis[2]);
        const rotAngle = Math.acos(clamp(dot(targetVec, FRONT), -1, 1));
        let qToFront = [0, 0, 0, 1];
        if (rotAxisLen > 1e-6) {
          qToFront = quatNormalize(quatAxisAngle(normalize(rotAxis), rotAngle));
        } else if (targetVec[2] < 0) {
          qToFront = [0, 1, 0, 0];
        }

        if (s.intro && !reduce) {
          state.orientation = quatNormalize(
            quatMultiply(quatAxisAngle(state.axis, -0.46), qToFront)
          );
          state.speed = 1.65;
        } else {
          state.orientation = qToFront;
          state.speed = 0;
        }
        state.target = first;
        state.front = first;
        state.initializedOrientation = true;
      } else {
        // Preserve the currently focused player cleanly across responsive lattice rebuilds
        let bestTile = -1;
        let bestZ = -Infinity;
        for (let i = 0; i < state.tiles.length; i++) {
          if (state.assign[i] !== prevActiveItem) continue;
          const z = rotate(state.orientation, state.tiles[i])[2];
          if (z > bestZ) {
            bestZ = z;
            bestTile = i;
          }
        }
        if (bestTile >= 0) {
          const targetVec = normalize(state.tiles[bestTile]);
          const rotAxis = cross(targetVec, FRONT);
          const rotAxisLen = Math.hypot(rotAxis[0], rotAxis[1], rotAxis[2]);
          const rotAngle = Math.acos(clamp(dot(targetVec, FRONT), -1, 1));
          let qToFront = [0, 0, 0, 1];
          if (rotAxisLen > 1e-6) {
            qToFront = quatNormalize(quatAxisAngle(normalize(rotAxis), rotAngle));
          } else if (targetVec[2] < 0) {
            qToFront = [0, 1, 0, 0];
          }
          state.orientation = qToFront;
          state.speed = 0;
          state.target = -1;
          state.front = bestTile;
          state.shown = prevActiveItem;
          state.candidate = prevActiveItem;
          state.moving = false;
        } else {
          state.front = nearest();
          if (state.target >= state.tiles.length) {
            state.target = -1;
          }
        }
      }
    };

    const uploadAtlas = () => {
      if (contextLost || gl.isContextLost() || !atlasTexture) {
        atlas.dirty = true;
        return;
      }
      atlas.dirty = false;
      try {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, atlasTexture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas.canvas);
        gl.generateMipmap(gl.TEXTURE_2D);
      } catch {
        atlas.dirty = true;
      }
    };

    const drawAtlasCell = (ctx, image, index, request) => {
      if (!alive || request !== atlas.request || !ctx) return false;
      if (!image || !image.naturalWidth || !image.naturalHeight) return false;
      try {
        const size = atlas.cell;
        const scale = Math.max(size / image.naturalWidth, size / image.naturalHeight);
        const width = image.naturalWidth * scale;
        const height = image.naturalHeight * scale;
        const x = (index % atlas.cells) * size;
        const y = Math.floor(index / atlas.cells) * size;
        ctx.save();
        ctx.beginPath();
        ctx.rect(x, y, size, size);
        ctx.clip();
        ctx.drawImage(image, x + (size - width) / 2, y + (size - height) / 2, width, height);
        ctx.restore();
        atlas.loaded.add(index);
        atlas.failed.delete(index);
        atlas.dirty = true;
        return true;
      } catch {
        return false;
      }
    };

    const loadSingleTile = (src, index, request, ctx, onSettled, attempt = 0) => {
      if (!alive || request !== atlas.request) return;
      if (!src) {
        onSettled();
        return;
      }

      const crossOrigin = isCrossOriginUrl(src);
      if (!crossOrigin && attempt === 0) {
        const cached = getRetainedImage(src);
        if (cached && drawAtlasCell(ctx, cached, index, request)) {
          onSettled();
          return;
        }
      }

      const image = new Image();
      if (crossOrigin) {
        image.crossOrigin = 'anonymous';
      }
      image.decoding = 'async';

      let finished = false;
      const retryOrFail = () => {
        if (finished || !alive || request !== atlas.request) return;
        finished = true;
        if (attempt < 3) {
          const delay = attempt === 0 ? 350 : attempt === 1 ? 900 : 2000;
          const id = window.setTimeout(() => {
            retryTimers.delete(id);
            loadSingleTile(src, index, request, ctx, onSettled, attempt + 1);
          }, delay);
          retryTimers.add(id);
          return;
        }
        atlas.failed.set(index, src);
        onSettled();
      };

      image.onload = () => {
        if (finished || !alive || request !== atlas.request) return;
        const commit = () => {
          if (finished || !alive || request !== atlas.request) return;
          if (drawAtlasCell(ctx, image, index, request)) {
            finished = true;
            onSettled();
          } else {
            retryOrFail();
          }
        };
        if (typeof image.decode === 'function') {
          image.decode().then(commit).catch(() => {
            if (image.naturalWidth > 0 && image.naturalHeight > 0) commit();
            else retryOrFail();
          });
        } else {
          commit();
        }
      };

      image.onerror = retryOrFail;
      image.src = src;
    };

    const retryFailedTiles = () => {
      if (!alive || !atlas.failed.size) return;
      const ctx = atlas.canvas.getContext('2d');
      if (!ctx) return;
      const request = atlas.request;
      const entries = Array.from(atlas.failed.entries());
      atlas.failed.clear();
      entries.forEach(([index, src]) => {
        loadSingleTile(src, index, request, ctx, () => wake(), 0);
      });
    };

    const loadItems = list => {
      const nextKey = list.map(item => item?.image ?? '').join('|');
      if (nextKey === atlas.key && list.length > 0 && atlas.loaded.size >= list.length) {
        layout();
        if (atlas.dirty) uploadAtlas();
        wake();
        return;
      }
      if (nextKey === atlas.key && atlas.failed.size > 0) {
        layout();
        retryFailedTiles();
        return;
      }

      clearRetryTimers();
      const request = ++atlas.request;
      atlas.key = nextKey;
      atlas.loaded.clear();
      atlas.failed.clear();
      const total = Math.max(1, list.length);
      atlas.cells = Math.ceil(Math.sqrt(total));
      atlas.cell = clamp(Math.floor(maxTexSize / atlas.cells), 64, 512);
      atlas.canvas.width = atlas.cells * atlas.cell;
      atlas.canvas.height = atlas.cells * atlas.cell;
      const ctx = atlas.canvas.getContext('2d');
      ctx?.clearRect(0, 0, atlas.canvas.width, atlas.canvas.height);
      uploadAtlas();
      layout();
      let pending = list.length;
      if (!pending) state.started = true;
      const done = () => {
        pending -= 1;
        if (pending <= 0) state.started = true;
        wake();
      };
      list.forEach((item, index) => {
        loadSingleTile(item?.image ?? '', index, request, ctx, done, 0);
      });
      if (atlas.dirty) {
        uploadAtlas();
        wake();
      }
    };

    const tileRadius = () =>
      0.5 * RADIUS * Math.sqrt((4 * Math.PI) / Math.max(1, state.count)) * settingsRef.current.tileSize;

    const restDistance = () => {
      const s = settingsRef.current;
      const aspect = state.width / state.height;
      const span = Math.tan(FOV / 2) * Math.min(1, aspect);
      return RADIUS + tileRadius() / (0.46 * s.zoom * span);
    };

    const measure = () => {
      const rest = restDistance();
      const radius = (tileRadius() / ((rest - RADIUS) * Math.tan(FOV / 2))) * (state.height / 2);
      const rounded = Math.round(radius);
      if (rounded !== state.tilePx) {
        state.tilePx = rounded;
        root.style.setProperty('--infinite-menu-tile', `${rounded}px`);
      }
      const mode = state.width / 2 - radius < 120 ? 'stacked' : 'side';
      if (mode !== state.layout) {
        state.layout = mode;
        setLayout(mode);
      }
    };

    const nearest = () => {
      let best = 0;
      let bestZ = -2;
      for (let i = 0; i < state.tiles.length; i++) {
        const z = rotate(state.orientation, state.tiles[i])[2];
        if (z > bestZ) {
          bestZ = z;
          best = i;
        }
      }
      return best;
    };

    const neighbor = (from, direction) => {
      const origin = rotate(state.orientation, state.tiles[from]);
      let best = -1;
      let bestScore = Infinity;
      for (let i = 0; i < state.tiles.length; i++) {
        if (i === from) continue;
        const c = rotate(state.orientation, state.tiles[i]);
        if (c[2] < 0) continue;
        const dx = c[0] - origin[0];
        const dy = c[1] - origin[1];
        const length = Math.hypot(dx, dy);
        if (length < 0.0001) continue;
        const align = (dx * direction[0] + dy * direction[1]) / length;
        if (align < 0.55) continue;
        const score = length * (2.2 - align);
        if (score < bestScore) {
          bestScore = score;
          best = i;
        }
      }
      return best;
    };

    const emitCandidate = tileIndex => {
      if (tileIndex < 0) return;
      const list = itemsRef.current;
      if (!list.length) return;
      const idx = (state.assign[tileIndex] ?? 0) % list.length;
      if (idx !== state.candidate) {
        state.candidate = idx;
        callbacksRef.current.onFocusCandidate?.(list[idx], idx);
      }
    };

    const goTo = index => {
      if (index < 0) return;
      state.target = index;
      state.speed = 0;
      state.idle = 0;
      emitCandidate(index);
      wake();
    };

    const pick = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      const aspect = rect.width / rect.height;
      const span = Math.tan(FOV / 2);
      const x = (((clientX - rect.left) / rect.width) * 2 - 1) * aspect;
      const y = 1 - ((clientY - rect.top) / rect.height) * 2 - state.shift;
      const radius = tileRadius();
      let best = -1;
      let bestDistance = Infinity;
      for (let i = 0; i < state.tiles.length; i++) {
        const c = rotate(state.orientation, state.tiles[i]);
        if (c[2] < 0.2) continue;
        const depth = state.camera - c[2] * RADIUS;
        const sx = (c[0] * RADIUS) / (depth * span);
        const sy = (c[1] * RADIUS) / (depth * span);
        const reach = (radius * (0.5 + 0.5 * c[2])) / (depth * span);
        const distance = Math.hypot(sx - x, sy - y);
        if (distance < reach && distance < bestDistance) {
          bestDistance = distance;
          best = i;
        }
      }
      return best;
    };

    const activate = (index, pointerType = lastPointerType) => {
      const list = itemsRef.current;
      if (!list.length) return;
      const itemIndex = (state.assign[index] ?? 0) % list.length;
      const item = list[itemIndex];
      const handler = callbacksRef.current.onItemClick;
      if (handler) handler(item, itemIndex, pointerType);
      else if (item?.link) window.open(item.link, item.link.startsWith('http') ? '_blank' : '_self', 'noopener');
    };

    const report = () => {
      const list = itemsRef.current;
      const index = list.length ? (state.assign[state.front] ?? 0) % list.length : 0;
      emitCandidate(state.front);
      if (!state.moving && index !== state.shown) {
        state.shown = index;
        setActive(index);
        callbacksRef.current.onActiveChange?.(list[index], index);
      }
    };

    const frame = now => {
      raf = 0;
      if (!alive || !visible || settingsRef.current.paused) return;
      const s = settingsRef.current;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      layout();
      if (atlas.dirty) uploadAtlas();
      if (state.started) state.reveal = Math.min(1, state.reveal + dt / (reduce ? 0.01 : 0.7));
      const minSide = Math.min(state.width, state.height);

      if (drag.active) {
        if (drag.dx || drag.dy) {
          const length = Math.hypot(drag.dx, drag.dy);
          const angle = (length / minSide) * 2.6;
          const axis = normalize([drag.dy, drag.dx, 0]);
          state.orientation = quatNormalize(quatMultiply(quatAxisAngle(axis, angle), state.orientation));
          const blend = 1 - Math.exp(-dt * 30);
          state.axis = normalize(state.axis.map((value, i) => value + (axis[i] - value) * blend));
          state.speed += (angle / dt - state.speed) * blend;
          drag.dx = 0;
          drag.dy = 0;
        } else {
          state.speed *= Math.exp(-dt * 14);
        }
      } else {
        if (state.speed > 0.0005) {
          state.orientation = quatNormalize(
            quatMultiply(quatAxisAngle(state.axis, state.speed * dt), state.orientation)
          );
          state.speed *= Math.exp(-dt * (6 - 5 * s.inertia));
        } else {
          state.speed = 0;
        }
        const goal = state.target >= 0 ? state.target : nearest();
        const current = rotate(state.orientation, state.tiles[goal]);
        const angle = Math.acos(clamp(dot(current, FRONT), -1, 1));
        const pull = clamp(1 - state.speed / 1.4, 0, 1);
        if (angle > 0.0002 && pull > 0) {
          const axis = cross(current, FRONT);
          const step = angle * (1 - Math.exp(-dt * (state.target >= 0 ? 6 : 8))) * pull;
          if (Math.hypot(axis[0], axis[1], axis[2]) > 1e-6) {
            state.orientation = quatNormalize(quatMultiply(quatAxisAngle(normalize(axis), step), state.orientation));
          }
        } else if (state.target >= 0 && state.speed === 0) {
          state.target = -1;
        }
        state.front = goal;
        if (state.target >= 0) {
          emitCandidate(state.target);
        } else if (state.speed <= 0.22) {
          emitCandidate(goal);
        }
      }

      const settledAngle = Math.acos(clamp(rotate(state.orientation, state.tiles[state.front])[2], -1, 1));
      const moving = drag.active || state.speed > 0.08 || settledAngle > 0.01;
      if (moving !== state.moving) {
        state.moving = moving;
        setMoving(moving);
        const list = itemsRef.current;
        const idx = list.length ? (state.assign[state.front] ?? 0) % list.length : 0;
        callbacksRef.current.onMovementChange?.(moving, list[idx], idx, lastPointerType);
      }
      state.settle += ((moving ? 0 : 1) - state.settle) * (1 - Math.exp(-dt * (moving ? 10 : 3)));
      if (!moving) report();

      const rest = restDistance();
      const pullAmount = clamp(drag.active ? 1 : state.speed / 2.2, 0, 1);
      const target = rest + s.pullBack * pullAmount * RADIUS * 1.25 + (1 - state.reveal) * RADIUS * 1.5;
      if (!state.camera) state.camera = target + RADIUS;
      state.camera += (target - state.camera) * (1 - Math.exp(-dt * 4.5));

      if (s.autoplay > 0 && !moving && !state.hovered && !state.focused && !reduce) {
        state.idle += dt;
        if (state.idle >= s.autoplay) {
          state.idle = 0;
          goTo(neighbor(state.front, [1, 0]));
        }
      } else {
        state.idle = 0;
      }

      measure();
      const shiftTarget = (s.showInfo && state.layout === 'stacked') ? Math.min(0.3, 72 / state.height) : 0;
      state.shift += (shiftTarget - state.shift) * (1 - Math.exp(-dt * 6));
      render();

      const busy =
        moving ||
        Math.abs(target - state.camera) > 0.001 ||
        Math.abs(shiftTarget - state.shift) > 0.0005 ||
        Math.abs((moving ? 0 : 1) - state.settle) > 0.002 ||
        state.reveal < 1 ||
        atlas.dirty ||
        !state.started;
      if (busy) raf = requestAnimationFrame(frame);
      else {
        last = 0;
        if (s.autoplay > 0 && !state.hovered && !state.focused && !reduce) {
          clearTimeout(timer);
          timer = window.setTimeout(wake, Math.max(16, (s.autoplay - state.idle) * 1000));
        }
      }
    };

    const render = () => {
      if (contextLost || gl.isContextLost() || !program || !vao || !atlasTexture) return;
      const s = settingsRef.current;
      const aspect = state.width / state.height;
      const f = 1 / Math.tan(FOV / 2);
      const near = 0.05;
      const far = 50;
      const projection = new Float32Array([
        f / aspect,
        0,
        0,
        0,
        0,
        f,
        0,
        0,
        0,
        0,
        (far + near) / (near - far),
        -1,
        0,
        0,
        (2 * far * near) / (near - far),
        0
      ]);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(program);
      const [qx, qy, qz, qw] = state.orientation;
      gl.uniform4f(uniforms.uOrientation, qx, qy, qz, qw);
      gl.uniformMatrix4fv(uniforms.uProjection, false, projection);
      gl.uniform1f(uniforms.uCamera, state.camera);
      gl.uniform1f(uniforms.uRadius, RADIUS);
      gl.uniform1f(uniforms.uTileRadius, tileRadius());
      gl.uniform4f(uniforms.uSpin, state.axis[0], state.axis[1], state.axis[2], reduce ? 0 : state.speed);
      gl.uniform1f(uniforms.uStretch, s.stretch);
      gl.uniform1f(uniforms.uShift, state.shift);
      gl.uniform1f(uniforms.uCells, atlas.cells);
      gl.uniform1f(uniforms.uInset, 2 / atlas.cell);
      gl.uniform1f(uniforms.uRoundness, s.roundness);
      gl.uniform1f(uniforms.uGrayscale, s.grayscale ? 1 : 0);
      gl.uniform1f(uniforms.uDim, s.dim * (0.45 + 0.55 * state.settle));
      gl.uniform1f(uniforms.uReveal, state.reveal);
      if (s.theme === 'light') {
        gl.uniform3f(uniforms.uPlaceholder, 0.92, 0.90, 0.86);
        gl.uniform3f(uniforms.uTone, 0.96, 0.949, 0.918);
      } else {
        gl.uniform3f(uniforms.uPlaceholder, 0.12, 0.12, 0.12);
        gl.uniform3f(uniforms.uTone, 0.063, 0.063, 0.063);
      }
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, atlasTexture);
      gl.bindVertexArray(vao);
      gl.drawElementsInstanced(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0, state.tiles.length);
      gl.bindVertexArray(null);
    };

    const wake = () => {
      clearTimeout(timer);
      if (raf || !alive || !visible || settingsRef.current.paused) return;
      raf = requestAnimationFrame(frame);
    };

    const pauseLoop = () => {
      clearTimeout(timer);
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      last = 0;
    };

    const resumeLoop = () => {
      if (!alive || settingsRef.current.paused) return;
      last = 0;
      resize();
      retryFailedTiles();
      wake();
    };

    const beginExternalDrag = (pointerId, clientX, clientY, pointerType = 'mouse') => {
      lastPointerType = pointerType || 'mouse';
      drag.active = true;
      drag.id = pointerId;
      drag.pointerType = lastPointerType;
      drag.x = clientX;
      drag.y = clientY;
      drag.dx = 0;
      drag.dy = 0;
      drag.moved = 0;
      drag.start = performance.now();
      gesture.state = GESTURE.SPHERE_DRAG;
      gesture.id = pointerId;
      gesture.pointerType = lastPointerType;
      gesture.captured = false;
      state.target = -1;
      wake();
    };

    const moveExternalDrag = (pointerId, clientX, clientY) => {
      if (!drag.active || pointerId !== drag.id) return;
      const dx = clientX - drag.x;
      const dy = clientY - drag.y;
      drag.x = clientX;
      drag.y = clientY;
      drag.dx += dx;
      drag.dy += dy;
      drag.moved += Math.hypot(dx, dy);
      wake();
    };

    const endExternalDrag = (pointerId, _clientX, _clientY, cancelled = false) => {
      if (!drag.active || pointerId !== drag.id) return;
      drag.active = false;
      drag.id = -1;
      gesture.state = GESTURE.IDLE;
      gesture.id = -1;
      gesture.captured = false;
      if (cancelled) {
        drag.dx = 0;
        drag.dy = 0;
        state.speed = 0;
        callbacksRef.current.onInteractionCancel?.();
      }
      wake();
    };

    const navigateDirection = (direction, pointerType = 'keyboard') => {
      lastPointerType = pointerType || 'keyboard';
      const targetIndex = neighbor(state.target >= 0 ? state.target : state.front, direction);
      if (targetIndex >= 0) {
        goTo(targetIndex);
      }
    };

    const navigateToItem = (itemIndex, pointerType = null, instant = false) => {
      const list = itemsRef.current;
      if (!list.length || !state.tiles.length) return false;
      const targetItem = ((Math.round(itemIndex) % list.length) + list.length) % list.length;
      if (pointerType) lastPointerType = pointerType;

      let bestTile = -1;
      let bestZ = -Infinity;
      for (let i = 0; i < state.tiles.length; i++) {
        if (state.assign[i] !== targetItem) continue;
        const z = rotate(state.orientation, state.tiles[i])[2];
        if (z > bestZ) {
          bestZ = z;
          bestTile = i;
        }
      }

      if (bestTile < 0) return false;
      if (instant) {
        const targetVec = normalize(state.tiles[bestTile]);
        const rotAxis = cross(targetVec, FRONT);
        const rotAxisLen = Math.hypot(rotAxis[0], rotAxis[1], rotAxis[2]);
        const rotAngle = Math.acos(clamp(dot(targetVec, FRONT), -1, 1));
        let qToFront = [0, 0, 0, 1];
        if (rotAxisLen > 1e-6) {
          qToFront = quatNormalize(quatAxisAngle(normalize(rotAxis), rotAngle));
        } else if (targetVec[2] < 0) {
          qToFront = [0, 1, 0, 0];
        }
        state.orientation = qToFront;
        state.speed = 0;
        state.target = -1;
        state.front = bestTile;
        state.shown = targetItem;
        emitCandidate(bestTile);
        setActive(targetItem);
        if (!settingsRef.current.paused) {
          render();
          wake();
        }
        return true;
      }
      goTo(bestTile);
      return true;
    };

    const releaseCanvasCapture = pointerId => {
      if (!gesture.captured) return;
      gesture.captured = false;
      try {
        if (canvas.hasPointerCapture?.(pointerId)) {
          canvas.releasePointerCapture(pointerId);
        }
      } catch {
        // Ignore invalid pointer capture release on interrupted touch/browser takeovers
      }
    };

    const resetGestureState = (pointerId, cancelVelocity = false) => {
      drag.active = false;
      drag.id = -1;
      drag.dx = 0;
      drag.dy = 0;
      gesture.state = GESTURE.IDLE;
      gesture.id = -1;
      if (pointerId >= 0) releaseCanvasCapture(pointerId);
      else gesture.captured = false;
      if (cancelVelocity) {
        state.speed = 0;
      }
    };

    const onPointerDown = event => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;

      if (event.pointerType === 'touch') {
        activeTouchPointers.add(event.pointerId);
        // Secondary touch pointer (e.g. pinch-to-zoom) cancels any pending/active sphere drag
        if (activeTouchPointers.size > 1) {
          if (drag.active || gesture.state === GESTURE.PENDING) {
            const prevId = gesture.id;
            resetGestureState(prevId, true);
            gesture.state = GESTURE.PAGE_SCROLL;
            callbacksRef.current.onInteractionCancel?.();
            wake();
          }
          return;
        }
      }

      lastPointerType = event.pointerType || 'mouse';
      gesture.id = event.pointerId;
      gesture.pointerType = lastPointerType;
      gesture.startX = event.clientX;
      gesture.startY = event.clientY;
      gesture.start = performance.now();
      gesture.captured = false;

      if (lastPointerType === 'touch') {
        // Defer drag/capture until directional intent is classified so vertical page scroll stays native
        gesture.state = GESTURE.PENDING;
        drag.active = false;
        drag.id = -1;
        drag.dx = 0;
        drag.dy = 0;
        drag.moved = 0;
        return;
      }

      // Mouse / pen: preserve immediate responsive drag behaviour
      try {
        canvas.setPointerCapture?.(event.pointerId);
        gesture.captured = true;
      } catch {
        gesture.captured = false;
      }
      gesture.state = GESTURE.SPHERE_DRAG;
      drag.active = true;
      drag.id = event.pointerId;
      drag.pointerType = lastPointerType;
      drag.x = event.clientX;
      drag.y = event.clientY;
      drag.dx = 0;
      drag.dy = 0;
      drag.moved = 0;
      drag.start = gesture.start;
      state.target = -1;
      wake();
    };

    const onPointerMove = event => {
      if (event.pointerType === 'touch' && activeTouchPointers.size > 1) return;
      if (event.pointerId !== gesture.id) return;

      if (gesture.state === GESTURE.PAGE_SCROLL || gesture.state === GESTURE.IDLE) {
        return;
      }

      if (gesture.state === GESTURE.PENDING) {
        const totalDx = event.clientX - gesture.startX;
        const totalDy = event.clientY - gesture.startY;
        const dist = Math.hypot(totalDx, totalDy);
        if (dist < GESTURE_THRESHOLD_PX) return;

        if (Math.abs(totalDx) > Math.abs(totalDy) * GESTURE_HORIZONTAL_RATIO) {
          // Classify as horizontal sphere drag; preserve full initial delta from startX/startY
          gesture.state = GESTURE.SPHERE_DRAG;
          try {
            canvas.setPointerCapture?.(event.pointerId);
            gesture.captured = true;
          } catch {
            gesture.captured = false;
          }
          drag.active = true;
          drag.id = event.pointerId;
          drag.pointerType = gesture.pointerType;
          drag.x = event.clientX;
          drag.y = event.clientY;
          drag.dx = totalDx;
          drag.dy = totalDy;
          drag.moved = dist;
          drag.start = gesture.start;
          state.target = -1;
          wake();
        } else {
          // Predominantly vertical intent: yield completely to native browser scrolling
          gesture.state = GESTURE.PAGE_SCROLL;
          drag.active = false;
          drag.dx = 0;
          drag.dy = 0;
        }
        return;
      }

      if (!drag.active || event.pointerId !== drag.id) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      drag.x = event.clientX;
      drag.y = event.clientY;
      drag.dx += dx;
      drag.dy += dy;
      drag.moved += Math.hypot(dx, dy);
      wake();
    };

    const onPointerUp = event => {
      if (event.pointerType === 'touch') {
        activeTouchPointers.delete(event.pointerId);
      }
      if (event.pointerId !== gesture.id) return;

      const prevState = gesture.state;
      const prevStart = gesture.start;
      const prevType = gesture.pointerType;
      const prevMoved = drag.moved;
      const wasDrag = drag.active;

      // Clear state BEFORE releasing pointer capture so subsequent lostpointercapture is a harmless no-op
      resetGestureState(event.pointerId, false);

      if (prevState === GESTURE.PAGE_SCROLL) {
        return;
      }

      const elapsed = performance.now() - prevStart;
      const isTap =
        (prevState === GESTURE.PENDING && elapsed < 450) ||
        (wasDrag && prevMoved < 6 && elapsed < 450);

      if (isTap) {
        const index = pick(event.clientX, event.clientY);
        if (index >= 0 && index === state.front) activate(index, prevType);
        else if (index >= 0) goTo(index);
      }
      wake();
    };

    const onPointerCancel = event => {
      if (event.pointerType === 'touch') {
        activeTouchPointers.delete(event.pointerId);
      }
      if (event.pointerId !== gesture.id && event.pointerId !== drag.id) return;

      const wasActiveOrPending =
        drag.active || gesture.state === GESTURE.PENDING || gesture.state === GESTURE.SPHERE_DRAG;
      resetGestureState(event.pointerId, true);
      if (wasActiveOrPending) {
        callbacksRef.current.onInteractionCancel?.();
      }
      wake();
    };

    const onLostPointerCapture = event => {
      if (event.pointerType === 'touch') {
        activeTouchPointers.delete(event.pointerId);
      }
      // If pointerup already ran, gesture.state is IDLE and drag.active is false -> no-op
      if (event.pointerId !== gesture.id && event.pointerId !== drag.id) return;
      if (!drag.active && gesture.state !== GESTURE.PENDING && gesture.state !== GESTURE.SPHERE_DRAG) {
        return;
      }
      gesture.captured = false;
      resetGestureState(-1, true);
      callbacksRef.current.onInteractionCancel?.();
      wake();
    };

    const onKeyDown = event => {
      const directions = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
      if (directions[event.key]) {
        event.preventDefault();
        lastPointerType = 'keyboard';
        goTo(neighbor(state.target >= 0 ? state.target : state.front, directions[event.key]));
      } else if (event.key === 'Enter' && event.target === root) {
        event.preventDefault();
        lastPointerType = 'keyboard';
        activate(state.front, 'keyboard');
      }
    };

    const onEnter = () => {
      state.hovered = true;
    };
    const onLeave = () => {
      state.hovered = false;
      wake();
    };
    const onFocusIn = () => {
      state.focused = true;
    };
    const onFocusOut = event => {
      if (root.contains(event.relatedTarget)) return;
      state.focused = false;
      wake();
    };

    const resize = () => {
      const maxDpr = window.innerWidth < 768 ? 1.5 : 2;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      state.width = Math.max(1, root.clientWidth);
      state.height = Math.max(1, root.clientHeight);
      canvas.width = Math.round(state.width * dpr);
      canvas.height = Math.round(state.height * dpr);
      render();
      wake();
    };

    const onContextLost = event => {
      event.preventDefault();
      contextLost = true;
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const onContextRestored = () => {
      contextLost = false;
      if (!alive) return;
      if (!initGLResources()) {
        callbacksRef.current.onWebGLError?.();
        return;
      }
      state.count = 0;
      state.itemCount = 0;
      layout();
      atlas.dirty = true;
      uploadAtlas();
      resize();
      wake();
    };

    engineRef.current = {
      loadItems,
      wake: () => {
        if (settingsRef.current.paused) return;
        retryFailedTiles();
        wake();
      },
      pauseLoop,
      resumeLoop,
      getTilePx: () => state.tilePx,
      beginExternalDrag,
      moveExternalDrag,
      endExternalDrag,
      navigateDirection,
      navigateToItem
    };

    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerCancel);
    canvas.addEventListener('lostpointercapture', onLostPointerCapture);
    root.addEventListener('keydown', onKeyDown);
    root.addEventListener('pointerenter', onEnter);
    root.addEventListener('pointerleave', onLeave);
    root.addEventListener('focusin', onFocusIn);
    root.addEventListener('focusout', onFocusOut);
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(root);
    const visibility = new IntersectionObserver(entries => {
      visible = entries.some(entry => entry.isIntersecting);
      if (visible) {
        last = 0;
        retryFailedTiles();
        wake();
      }
    });
    visibility.observe(root);
    layout();
    resize();

    return () => {
      alive = false;
      clearRetryTimers();
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      engineRef.current = null;
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      activeTouchPointers.clear();
      resetGestureState(-1, true);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerCancel);
      canvas.removeEventListener('lostpointercapture', onLostPointerCapture);
      root.removeEventListener('keydown', onKeyDown);
      root.removeEventListener('pointerenter', onEnter);
      root.removeEventListener('pointerleave', onLeave);
      root.removeEventListener('focusin', onFocusIn);
      root.removeEventListener('focusout', onFocusOut);
      resizeObserver.disconnect();
      visibility.disconnect();
      if (!gl.isContextLost()) {
        if (atlasTexture) gl.deleteTexture(atlasTexture);
        if (cornerBuffer) gl.deleteBuffer(cornerBuffer);
        if (indexBuffer) gl.deleteBuffer(indexBuffer);
        if (tileBuffer) gl.deleteBuffer(tileBuffer);
        if (vao) gl.deleteVertexArray(vao);
        if (program) gl.deleteProgram(program);
        if (vertex) gl.deleteShader(vertex);
        if (fragment) gl.deleteShader(fragment);
      }
    };
  }, []);

  useEffect(() => {
    engineRef.current?.loadItems(items);
  }, [items]);

  // Pause or resume the WebGL animation loop cleanly when Grid mode or offscreen pausing is active
  useEffect(() => {
    if (paused) {
      engineRef.current?.pauseLoop?.();
    } else {
      engineRef.current?.resumeLoop?.();
    }
  }, [paused]);

  // Targeted wake: only invalidate the WebGL render loop when render-affecting props change
  // (items loading, pointer/keyboard input, resize, visibility, and context restore already call wake()).
  useEffect(() => {
    if (!paused) {
      engineRef.current?.wake();
    }
  }, [
    count,
    tileSize,
    roundness,
    zoom,
    pullBack,
    stretch,
    inertia,
    autoplay,
    grayscale,
    dim,
    intro,
    showInfo,
    paused,
    theme,
    accentColor,
    backgroundColor
  ]);

  const current = items.length ? items[active % items.length] : null;
  const ink = settings.theme === 'light' ? '#120f17' : '#ffffff';
  const accent = accentColor || ink;
  const onAccent = luminance(accent) > 0.5 ? '#120f17' : '#ffffff';
  const hasAction = Boolean(current?.link || onItemClick);

  const handleAction = event => {
    if (!current) return;
    if (onItemClick) {
      onItemClick(current, active % items.length);
      if (!current.link) event.preventDefault();
    }
  };

  return (
    <div
      ref={rootRef}
      className={`infinite-menu${className ? ` ${className}` : ''}`}
      tabIndex={0}
      role="group"
      aria-roledescription="carousel"
      aria-label={current?.title || 'Infinite menu'}
      style={{
        backgroundColor,
        '--infinite-menu-text': ink,
        '--infinite-menu-accent': accent,
        '--infinite-menu-on-accent': onAccent,
        '--infinite-menu-shadow':
          settings.theme === 'light' ? '0 2px 18px rgba(255, 255, 255, 0.7)' : '0 2px 18px rgba(0, 0, 0, 0.45)',
        ...style
      }}
    >
      <canvas ref={canvasRef} className="infinite-menu__canvas" />
      {showInfo &&
        current &&
        (renderInfo ? (
          <div className="infinite-menu__custom">{renderInfo(current, active % items.length, moving)}</div>
        ) : (
          <div className="infinite-menu__info" data-moving={moving} data-layout={layout}>
            {current.title && <h2 className="infinite-menu__title">{current.title}</h2>}
            {current.description && <p className="infinite-menu__description">{current.description}</p>}
            {hasAction &&
              (current.link ? (
                <a
                  className="infinite-menu__action"
                  href={current.link}
                  target={current.link.startsWith('http') ? '_blank' : undefined}
                  rel={current.link.startsWith('http') ? 'noreferrer' : undefined}
                  aria-label={current.title ? `Open ${current.title}` : 'Open'}
                  onClick={handleAction}
                >
                  <ArrowIcon />
                </a>
              ) : (
                <button
                  type="button"
                  className="infinite-menu__action"
                  aria-label={current.title ? `Open ${current.title}` : 'Open'}
                  onClick={handleAction}
                >
                  <ArrowIcon />
                </button>
              ))}
          </div>
        ))}
    </div>
  );
});

InfiniteMenu.displayName = 'InfiniteMenu';

export default InfiniteMenu;
