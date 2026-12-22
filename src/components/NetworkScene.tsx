import { useEffect, useRef } from 'react';
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  LineBasicMaterial,
  LineSegments,
  PerspectiveCamera,
  Points,
  SRGBColorSpace,
  Scene,
  ShaderMaterial,
  Vector3,
  WebGLRenderer,
} from 'three';

/*
 * "Living network": nodes on a loose sphere, each linked to its nearest
 * neighbours, with amber packets travelling edge to edge like messages
 * through a distributed system. Arriving packets make the node flare.
 *
 * Fixed behind the whole page. Cursor leans the network, scrolling dollies
 * the camera in and dims it so text stays readable. Reduced motion: one
 * static frame, no loop. Hidden tab: loop stops.
 */

/** Reads a colour token from :root and converts it (oklch included) to RGB via a 1px canvas. */
function tokenColor(name: string) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const color = new Color();
  if (!ctx || !value) return color;
  ctx.fillStyle = value;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return color.setRGB(r / 255, g / 255, b / 255, SRGBColorSpace);
}

const glowVertex = /* glsl */ `
  attribute float size;
  attribute vec3 color;
  varying vec3 vColor;
  uniform float uPixelRatio;
  void main() {
    vColor = color;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = size * uPixelRatio * (36.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;

const glowFragment = /* glsl */ `
  varying vec3 vColor;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float halo = smoothstep(0.5, 0.0, d);
    float core = smoothstep(0.14, 0.0, d);
    float a = halo * halo * 0.65 + core;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor * (0.6 + core), a);
  }
`;

function glowMaterial(pixelRatio: number) {
  return new ShaderMaterial({
    uniforms: { uPixelRatio: { value: pixelRatio } },
    vertexShader: glowVertex,
    fragmentShader: glowFragment,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
}

interface Packet {
  from: number;
  to: number;
  t: number;
  speed: number;
}

export default function NetworkScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return; // No WebGL: the CSS background carries the page.
    }

    // Midnight tokens: azure signal for messages, ink for nodes, rules for links.
    const SIGNAL = tokenColor('--color-accent');
    const NODE = tokenColor('--color-ink-2');
    const LINK = tokenColor('--color-accent-2');
    const DUST = tokenColor('--color-rule-2');

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const small = window.innerWidth < 768;
    const pixelRatio = Math.min(window.devicePixelRatio, 1.75);
    renderer.setPixelRatio(pixelRatio);
    renderer.setClearColor(0x000000, 0);

    const scene = new Scene();
    const camera = new PerspectiveCamera(50, 1, 0.1, 120);
    const network = new Group();
    scene.add(network);

    // --- Nodes: jittered Fibonacci sphere ---------------------------------
    const N = small ? 90 : 150;
    const R = 6.2;
    const nodes: Vector3[] = [];
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = i * Math.PI * (3 - Math.sqrt(5));
      const jitter = 0.72 + Math.random() * 0.5;
      nodes.push(new Vector3(Math.cos(theta) * r * R * jitter, y * R * 0.82 * jitter, Math.sin(theta) * r * R * jitter));
    }

    // --- Edges: each node to its 3 nearest neighbours ------------------------
    const adjacency: number[][] = nodes.map(() => []);
    const edgeSet = new Set<string>();
    nodes.forEach((a, i) => {
      nodes
        .map((b, j) => ({ j, d: a.distanceToSquared(b) }))
        .filter((o) => o.j !== i)
        .sort((p, q) => p.d - q.d)
        .slice(0, 3)
        .forEach(({ j }) => {
          const key = i < j ? `${i}-${j}` : `${j}-${i}`;
          if (edgeSet.has(key)) return;
          edgeSet.add(key);
          adjacency[i].push(j);
          adjacency[j].push(i);
        });
    });
    const edgePositions = new Float32Array(edgeSet.size * 6);
    [...edgeSet].forEach((key, k) => {
      const [i, j] = key.split('-').map(Number);
      nodes[i].toArray(edgePositions, k * 6);
      nodes[j].toArray(edgePositions, k * 6 + 3);
    });
    const edgeGeo = new BufferGeometry();
    edgeGeo.setAttribute('position', new BufferAttribute(edgePositions, 3));
    const edgeMat = new LineBasicMaterial({ color: LINK, transparent: true, opacity: 0.28, blending: AdditiveBlending, depthWrite: false });
    network.add(new LineSegments(edgeGeo, edgeMat));

    // Node points with a per-node flare that decays after a packet arrives.
    const nodePos = new Float32Array(N * 3);
    const nodeColor = new Float32Array(N * 3);
    const nodeSize = new Float32Array(N);
    const baseSize = new Float32Array(N);
    const flare = new Float32Array(N);
    nodes.forEach((v, i) => {
      v.toArray(nodePos, i * 3);
      const c = Math.random() < 0.1 ? SIGNAL : NODE;
      c.toArray(nodeColor, i * 3);
      baseSize[i] = 2.2 + Math.random() * 2.4;
      nodeSize[i] = baseSize[i];
    });
    const nodeGeo = new BufferGeometry();
    nodeGeo.setAttribute('position', new BufferAttribute(nodePos, 3));
    nodeGeo.setAttribute('color', new BufferAttribute(nodeColor, 3));
    nodeGeo.setAttribute('size', new BufferAttribute(nodeSize, 1));
    const nodeMat = glowMaterial(pixelRatio);
    network.add(new Points(nodeGeo, nodeMat));

    // --- Packets: amber lights travelling edge to edge ------------------------
    const P = small ? 40 : 75;
    const packets: Packet[] = [];
    const packetPos = new Float32Array(P * 3);
    const packetColor = new Float32Array(P * 3);
    const packetSize = new Float32Array(P);
    for (let p = 0; p < P; p++) {
      const from = Math.floor(Math.random() * N);
      const to = adjacency[from][Math.floor(Math.random() * adjacency[from].length)] ?? from;
      packets.push({ from, to, t: reduceMotion ? 0.5 : Math.random(), speed: 0.9 + Math.random() * 1.3 });
      SIGNAL.toArray(packetColor, p * 3);
      packetSize[p] = 3.2 + Math.random() * 1.6;
    }
    const packetGeo = new BufferGeometry();
    packetGeo.setAttribute('position', new BufferAttribute(packetPos, 3));
    packetGeo.setAttribute('color', new BufferAttribute(packetColor, 3));
    packetGeo.setAttribute('size', new BufferAttribute(packetSize, 1));
    const packetMat = glowMaterial(pixelRatio);
    network.add(new Points(packetGeo, packetMat));

    // --- Distant dust for depth ------------------------------------------------
    const D = small ? 500 : 1100;
    const dustPos = new Float32Array(D * 3);
    const dustColor = new Float32Array(D * 3);
    const dustSize = new Float32Array(D);
    for (let i = 0; i < D; i++) {
      const v = new Vector3().randomDirection().multiplyScalar(16 + Math.random() * 30);
      v.toArray(dustPos, i * 3);
      DUST.toArray(dustColor, i * 3);
      dustSize[i] = 1 + Math.random() * 1.6;
    }
    const dustGeo = new BufferGeometry();
    dustGeo.setAttribute('position', new BufferAttribute(dustPos, 3));
    dustGeo.setAttribute('color', new BufferAttribute(dustColor, 3));
    dustGeo.setAttribute('size', new BufferAttribute(dustSize, 1));
    const dustMat = glowMaterial(pixelRatio);
    const dust = new Points(dustGeo, dustMat);
    scene.add(dust);

    const tmp = new Vector3();
    const placePackets = () => {
      packets.forEach((pk, p) => {
        tmp.copy(nodes[pk.from]).lerp(nodes[pk.to], pk.t);
        tmp.toArray(packetPos, p * 3);
      });
      packetGeo.attributes.position.needsUpdate = true;
    };

    // --- Layout, pointer, scroll ----------------------------------------------
    let wide = false;
    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      wide = w >= 1024;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();

    const pointer = { x: 0, y: 0 };
    const lean = { x: 0, y: 0 };
    const onPointer = (e: PointerEvent) => {
      pointer.x = e.clientX / window.innerWidth - 0.5;
      pointer.y = e.clientY / window.innerHeight - 0.5;
    };

    let dolly = 0;
    let lastOpacity = -1;
    const applyFrame = (dt: number) => {
      const vh = window.innerHeight;
      const max = Math.max(1, document.documentElement.scrollHeight - vh);
      const progress = window.scrollY / max;
      dolly += (progress - dolly) * Math.min(1, dt * 3);

      lean.x += (pointer.y * 0.35 - lean.x) * Math.min(1, dt * 2.5);
      lean.y += (pointer.x * 0.5 - lean.y) * Math.min(1, dt * 2.5);

      network.position.set(wide ? 5 - dolly * 5 : 0, wide ? 0.6 : 2.4, 0);
      network.rotation.x = lean.x + dolly * 0.9;
      network.rotation.y += dt * 0.045;
      network.rotation.z = lean.y * 0.15;
      camera.position.set(lean.y * 1.5, -lean.x * 1.2, (small ? 21 : 17) - dolly * 9);
      camera.lookAt(network.position.x * 0.6, 0, 0);
      dust.rotation.y -= dt * 0.006;

      // Dim the scene once the reader is past the hero.
      const opacity = 1 - Math.min(1, window.scrollY / vh) * 0.72;
      if (Math.abs(opacity - lastOpacity) > 0.005) {
        canvas.style.opacity = opacity.toFixed(3);
        lastOpacity = opacity;
      }
    };

    const stepPackets = (dt: number) => {
      packets.forEach((pk) => {
        const len = nodes[pk.from].distanceTo(nodes[pk.to]) || 1;
        pk.t += (dt * pk.speed) / len;
        if (pk.t >= 1) {
          flare[pk.to] = 1;
          const options = adjacency[pk.to].filter((n) => n !== pk.from);
          const pool = options.length ? options : adjacency[pk.to];
          pk.from = pk.to;
          pk.to = pool[Math.floor(Math.random() * pool.length)];
          pk.t = 0;
        }
      });
      placePackets();
      for (let i = 0; i < N; i++) {
        if (flare[i] > 0) {
          flare[i] = Math.max(0, flare[i] - dt * 1.8);
          nodeSize[i] = baseSize[i] * (1 + flare[i] * 1.6);
        }
      }
      nodeGeo.attributes.size.needsUpdate = true;
    };

    canvas.style.transition = 'opacity 1.4s cubic-bezier(0.23, 1, 0.32, 1)';

    if (reduceMotion) {
      placePackets();
      applyFrame(1);
      renderer.render(scene, camera);
      const onResize = () => {
        resize();
        applyFrame(1);
        renderer.render(scene, camera);
      };
      window.addEventListener('resize', onResize);
      return () => {
        window.removeEventListener('resize', onResize);
        renderer.dispose();
      };
    }

    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      stepPackets(dt);
      applyFrame(dt);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const onVisibility = () => (document.hidden ? stop() : start());

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointer, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    start();

    return () => {
      stop();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('visibilitychange', onVisibility);
      [edgeGeo, nodeGeo, packetGeo, dustGeo].forEach((g) => g.dispose());
      [edgeMat, nodeMat, packetMat, dustMat].forEach((m) => m.dispose());
      renderer.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full opacity-0"
    />
  );
}
