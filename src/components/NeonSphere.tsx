import { useEffect, useRef } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";

const CYAN = new THREE.Color("#0abaff");
const BLUE = new THREE.Color("#2258fd");
const MINT = new THREE.Color("#07f8e4");

const wireVertex = /* glsl */ `
  varying vec3 vNormalV;
  varying vec3 vViewDir;
  varying float vY;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormalV = normalize(normalMatrix * normalize(position));
    vViewDir = normalize(-mv.xyz);
    vY = normalize(position).y;
    gl_Position = projectionMatrix * mv;
  }
`;

const wireFragment = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform vec3 uCyan;
  uniform vec3 uBlue;
  uniform vec3 uMint;
  varying vec3 vNormalV;
  varying vec3 vViewDir;
  varying float vY;
  void main() {
    float fres = 1.0 - abs(dot(normalize(vNormalV), normalize(vViewDir)));
    fres = pow(fres, 1.6);
    // banda de "escaneo" que recorre la esfera de arriba a abajo
    float scan = smoothstep(0.14, 0.0, abs(vY - sin(uTime * 0.5) * 0.9));
    vec3 col = mix(uBlue, uCyan, fres);
    col = mix(col, uMint, scan);
    float a = (0.16 + fres * 0.75 + scan * 0.7) * uOpacity;
    gl_FragColor = vec4(col * a, a);
  }
`;

const shellFragment = /* glsl */ `
  uniform float uOpacity;
  uniform vec3 uCyan;
  uniform vec3 uBlue;
  varying vec3 vNormalV;
  varying vec3 vViewDir;
  varying float vY;
  void main() {
    float fres = 1.0 - abs(dot(normalize(vNormalV), normalize(vViewDir)));
    float rim = pow(fres, 3.0);
    vec3 col = mix(uBlue, uCyan, rim);
    float a = rim * 0.55 * uOpacity;
    gl_FragColor = vec4(col * a, a);
  }
`;

const pointsVertex = /* glsl */ `
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uTime;
  attribute float aSeed;
  varying float vTw;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vTw = 0.55 + 0.45 * sin(uTime * 1.6 + aSeed * 40.0);
    gl_PointSize = uSize * uPixelRatio * (6.0 / -mv.z) * (0.6 + aSeed * 0.8);
    gl_Position = projectionMatrix * mv;
  }
`;

const pointsFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vTw;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d) * vTw * uOpacity;
    gl_FragColor = vec4(uColor * a, a);
  }
`;

const additive = {
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
} as const;

function randomInShell(count: number, rMin: number, rMax: number) {
  const pos = new Float32Array(count * 3);
  const seed = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const u = Math.random() * 2 - 1;
    const t = Math.random() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const r = rMin + Math.cbrt(Math.random()) * (rMax - rMin);
    pos[i * 3] = r * s * Math.cos(t);
    pos[i * 3 + 1] = r * u;
    pos[i * 3 + 2] = r * s * Math.sin(t);
    seed[i] = Math.random();
  }
  return { pos, seed };
}

function seedFromPositions(position: THREE.BufferAttribute) {
  const seed = new Float32Array(position.count);
  for (let i = 0; i < seed.length; i++) seed[i] = Math.random();
  return seed;
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

/**
 * Esfera neon wireframe renderizada con three.js.
 * Al hacer scroll la cámara entra en la esfera (reemplaza el antiguo `scale`).
 */
export default function NeonSphere() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        powerPreference: "high-performance",
      });
    } catch {
      return; // sin WebGL: queda el fondo CSS del contenedor
    }
    renderer.setClearColor(0x02050a, 1);
    container.appendChild(renderer.domElement);
    renderer.domElement.style.display = "block";
    renderer.domElement.setAttribute("aria-hidden", "true");

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.01, 100);
    const CAM_Z = 6;

    // --- esfera -----------------------------------------------------------
    const sphere = new THREE.Group();
    scene.add(sphere);

    const ico = new THREE.IcosahedronGeometry(1, 3);
    const wireGeo = new THREE.WireframeGeometry(ico);
    const sharedUniforms = {
      uTime: { value: 0 },
      uOpacity: { value: 1 },
      uCyan: { value: CYAN },
      uBlue: { value: BLUE },
      uMint: { value: MINT },
    };
    const wireMat = new THREE.ShaderMaterial({
      ...additive,
      uniforms: sharedUniforms,
      vertexShader: wireVertex,
      fragmentShader: wireFragment,
    });
    sphere.add(new THREE.LineSegments(wireGeo, wireMat));

    // cascarón con brillo en el borde (efecto Fresnel)
    const shellGeo = new THREE.SphereGeometry(1.0, 64, 48);
    const shellMat = new THREE.ShaderMaterial({
      ...additive,
      side: THREE.DoubleSide,
      uniforms: sharedUniforms,
      vertexShader: wireVertex,
      fragmentShader: shellFragment,
    });
    sphere.add(new THREE.Mesh(shellGeo, shellMat));

    // nodos en los vértices
    const nodesGeo = new THREE.BufferGeometry();
    const icoPos = ico.getAttribute("position") as THREE.BufferAttribute;
    nodesGeo.setAttribute("position", icoPos);
    nodesGeo.setAttribute(
      "aSeed",
      new THREE.BufferAttribute(seedFromPositions(icoPos), 1),
    );
    const nodesMat = new THREE.ShaderMaterial({
      ...additive,
      uniforms: {
        uTime: sharedUniforms.uTime,
        uOpacity: sharedUniforms.uOpacity,
        uPixelRatio: { value: 1 },
        uSize: { value: 5 },
        uColor: { value: MINT },
      },
      vertexShader: pointsVertex,
      fragmentShader: pointsFragment,
    });
    sphere.add(new THREE.Points(nodesGeo, nodesMat));

    // partículas dentro de la esfera (se ven al "entrar")
    const inner = randomInShell(500, 0.05, 0.95);
    const innerGeo = new THREE.BufferGeometry();
    innerGeo.setAttribute("position", new THREE.BufferAttribute(inner.pos, 3));
    innerGeo.setAttribute("aSeed", new THREE.BufferAttribute(inner.seed, 1));
    const innerMat = new THREE.ShaderMaterial({
      ...additive,
      uniforms: {
        uTime: sharedUniforms.uTime,
        uOpacity: { value: 0.9 },
        uPixelRatio: { value: 1 },
        uSize: { value: 3 },
        uColor: { value: CYAN },
      },
      vertexShader: pointsVertex,
      fragmentShader: pointsFragment,
    });
    sphere.add(new THREE.Points(innerGeo, innerMat));

    // campo de estrellas (en la escena, no en la esfera: no rota con ella)
    const stars = randomInShell(1400, 7, 40);
    const starsGeo = new THREE.BufferGeometry();
    starsGeo.setAttribute("position", new THREE.BufferAttribute(stars.pos, 3));
    starsGeo.setAttribute("aSeed", new THREE.BufferAttribute(stars.seed, 1));
    const starsMat = new THREE.ShaderMaterial({
      ...additive,
      uniforms: {
        uTime: sharedUniforms.uTime,
        uOpacity: { value: 0.8 },
        uPixelRatio: { value: 1 },
        uSize: { value: 5 },
        uColor: { value: new THREE.Color("#dcfeef") },
      },
      vertexShader: pointsVertex,
      fragmentShader: pointsFragment,
    });
    const starsPoints = new THREE.Points(starsGeo, starsMat);
    scene.add(starsPoints);

    // --- postprocesado (bloom) -------------------------------------------
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(
      new THREE.Vector2(1, 1),
      0.55, // strength
      0.4, // radius
      0.12, // threshold
    );
    composer.addPass(bloom);
    composer.addPass(new OutputPass());

    // --- layout / resize ---------------------------------------------------
    let radius = 3;
    let centerY = -3;
    const pointMats = [nodesMat, innerMat, starsMat];

    const resize = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      const pr = Math.min(window.devicePixelRatio || 1, w < 768 ? 1.5 : 2);
      renderer.setPixelRatio(pr);
      renderer.setSize(w, h);
      composer.setPixelRatio(pr);
      composer.setSize(w, h);
      bloom.resolution.set(w / 2, h / 2);
      pointMats.forEach((m) => {
        m.uniforms.uPixelRatio.value = pr;
      });

      camera.aspect = w / h;
      camera.updateProjectionMatrix();

      const viewH = 2 * CAM_Z * Math.tan(THREE.MathUtils.degToRad(22.5));
      const viewW = viewH * camera.aspect;
      radius = clamp(viewW * 0.55, 1.7, 3.6);
      const topY = viewH * 0.04; // cima de la esfera, bajo el texto
      centerY = topY - radius;
      sphere.scale.setScalar(radius);
      sphere.position.set(0, centerY, 0);
      draw();
    };

    // --- animación ---------------------------------------------------------
    const pointer = { x: 0, y: 0 };
    const onPointer = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const camPos = new THREE.Vector3();
    const camTarget = new THREE.Vector3();
    let rotY = 0;
    let tiltX = 0;
    let tiltY = 0;
    let last = performance.now();
    let elapsed = 0;

    function draw(dt = 0) {
      elapsed += dt;
      sharedUniforms.uTime.value = elapsed;

      // progreso del scroll: 0 = fuera de la esfera, 1 = dentro
      const p = reduced
        ? 0
        : clamp(window.scrollY / (window.innerHeight * 0.9), 0, 1);
      const e = smooth(p);

      // la cámara viaja desde fuera hasta el centro de la esfera
      camPos.set(0, centerY * e, CAM_Z * (1 - e));
      camTarget.set(0, centerY * e, -e);
      camera.position.copy(camPos);
      camera.lookAt(camTarget);
      sharedUniforms.uOpacity.value = 1 - 0.45 * e;

      if (!reduced) {
        rotY += dt * 0.12;
        tiltX += (pointer.y * 0.25 - tiltX) * 0.04;
        tiltY += (pointer.x * 0.35 - tiltY) * 0.04;
      }
      sphere.rotation.set(tiltX, rotY + tiltY, 0);
      starsPoints.rotation.y = rotY * 0.15;

      composer.render();
    }

    let raf = 0;
    let running = false;
    let visible = true;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      draw(dt);
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (running || reduced || !visible || document.hidden) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(container);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(container);
    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pointermove", onPointer, { passive: true });

    resize();
    start();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointer);
      [ico, wireGeo, shellGeo, nodesGeo, innerGeo, starsGeo].forEach((g) =>
        g.dispose(),
      );
      [wireMat, shellMat, nodesMat, innerMat, starsMat].forEach((m) =>
        m.dispose(),
      );
      composer.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={containerRef} className="absolute inset-0" />;
}
