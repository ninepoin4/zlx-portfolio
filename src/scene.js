import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/**
 * Persistent single-canvas WebGL stage:
 * 1. Procedural studio-lit chrome-titanium sculptural ribbon + cinnabar filament + baroque pearl
 * 2. Scroll-choreographed transition into a 3D glass-framed 9:16 VideoTexture slate for Section 01
 * 3. Toggleable GPU WebGL optical loupe (RenderTarget barrel magnification + subtle dispersion)
 */
export function createStage(canvas, opts = {}) {
  const reduced = !!opts.reduced;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 80);
  camera.position.set(0, 0.05, 8.6);

  // Studio environment reflections without external HDR requests
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.038).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.85;

  // Lighting rig
  const keyLight = new THREE.DirectionalLight('#f8efe2', 2.1);
  keyLight.position.set(4.5, 5.2, 6.0);
  scene.add(keyLight);

  const coolFill = new THREE.DirectionalLight('#8da8d8', 0.9);
  coolFill.position.set(-5.5, 2.0, 3.0);
  scene.add(coolFill);

  const rimLight = new THREE.DirectionalLight('#e2452a', 1.65);
  rimLight.position.set(-3.2, -3.8, -2.5);
  scene.add(rimLight);

  const cursorLight = new THREE.PointLight('#ff6444', 10, 18, 1.6);
  cursorLight.position.set(2.0, 1.2, 4.2);
  scene.add(cursorLight);

  const warmSpot = new THREE.PointLight('#fff4e4', 14, 22, 1.5);
  warmSpot.position.set(-1.5, 2.6, 5.2);
  scene.add(warmSpot);

  // ------------------------------------------------------------------
  // 1. Sculptural Hero Group (derived from ribbon_v3.py parametric helix)
  // ------------------------------------------------------------------
  const heroGroup = new THREE.Group();
  scene.add(heroGroup);

  const ribbonCenter = (t) => {
    const R = 1.86 - 0.085 * t;
    return new THREE.Vector3(
      R * Math.cos(t * 1.03),
      R * Math.sin(t * 1.03) * 0.56,
      1.68 - 0.42 * t,
    );
  };

  function buildRibbonGeometry(segments = 280) {
    const span = 2.25 * Math.PI;
    const thickness = 0.022;
    const positions = [];
    const indices = [];

    const up = new THREE.Vector3(0, 0, 1);
    const tangent = new THREE.Vector3();
    const side = new THREE.Vector3();
    const normal = new THREE.Vector3();

    for (let i = 0; i <= segments; i++) {
      const u = i / segments;
      const t = u * span;
      const c = ribbonCenter(t);
      const cNext = ribbonCenter(t + 0.004);
      tangent.subVectors(cNext, c).normalize();
      side.crossVectors(tangent, up).normalize();

      const ang = 2.35 * t + 0.4;
      const taper = Math.pow(Math.sin(Math.PI * u), 0.44);
      const w = 0.34 * (0.72 + 0.28 * Math.sin(2.1 * t + 1.0)) * Math.max(0.02, taper);

      side.applyAxisAngle(tangent, ang);
      normal.crossVectors(tangent, side).normalize();

      const edgeOffset = side.clone().multiplyScalar(w);
      const thickOffset = normal.clone().multiplyScalar(thickness * (0.35 + 0.65 * taper));

      // 4 vertices per cross-section: +side/+thick, -side/+thick, -side/-thick, +side/-thick
      const p0 = c.clone().add(edgeOffset).add(thickOffset);
      const p1 = c.clone().sub(edgeOffset).add(thickOffset);
      const p2 = c.clone().sub(edgeOffset).sub(thickOffset);
      const p3 = c.clone().add(edgeOffset).sub(thickOffset);

      positions.push(
        p0.x, p0.y, p0.z,
        p1.x, p1.y, p1.z,
        p2.x, p2.y, p2.z,
        p3.x, p3.y, p3.z,
      );
    }

    for (let i = 0; i < segments; i++) {
      const a = i * 4;
      const b = (i + 1) * 4;
      // Top, bottom, right side, left side
      indices.push(a + 0, a + 1, b + 1, a + 0, b + 1, b + 0);
      indices.push(a + 2, a + 3, b + 3, a + 2, b + 3, b + 2);
      indices.push(a + 3, a + 0, b + 0, a + 3, b + 0, b + 3);
      indices.push(a + 1, a + 2, b + 2, a + 1, b + 2, b + 1);
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    return geom;
  }

  function buildFilamentCurve(segments = 220) {
    const span = 2.25 * Math.PI;
    const up = new THREE.Vector3(0, 0, 1);
    const tangent = new THREE.Vector3();
    const side = new THREE.Vector3();
    const pts = [];

    for (let i = 0; i <= segments; i++) {
      const u = i / segments;
      const t = u * span;
      const c = ribbonCenter(t);
      const cNext = ribbonCenter(t + 0.004);
      tangent.subVectors(cNext, c).normalize();
      side.crossVectors(tangent, up).normalize();
      side.applyAxisAngle(tangent, 2.35 * t + 0.4);
      const taper = Math.pow(Math.sin(Math.PI * u), 0.3);
      const w = 0.365 * (0.72 + 0.28 * Math.sin(2.1 * t + 1.0)) * Math.max(0.05, taper);
      pts.push(c.clone().addScaledVector(side, w + 0.015));
    }
    return new THREE.CatmullRomCurve3(pts);
  }

  const ribbonMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#eae4d9'),
    metalness: 0.96,
    roughness: 0.12,
    clearcoat: 0.9,
    clearcoatRoughness: 0.08,
    iridescence: 0.46,
    iridescenceIOR: 1.4,
    envMapIntensity: 1.7,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 1,
  });

  const ribbonMesh = new THREE.Mesh(buildRibbonGeometry(), ribbonMat);
  ribbonMesh.rotation.set(0.32, -0.42, 0.22);
  heroGroup.add(ribbonMesh);

  const filamentMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#e2452a'),
    emissive: new THREE.Color('#e2452a'),
    emissiveIntensity: 1.55,
    roughness: 0.28,
    metalness: 0.3,
    transparent: true,
    opacity: 0.95,
  });
  const filamentMesh = new THREE.Mesh(
    new THREE.TubeGeometry(buildFilamentCurve(), 240, 0.01, 8, false),
    filamentMat,
  );
  filamentMesh.rotation.copy(ribbonMesh.rotation);
  heroGroup.add(filamentMesh);

  // Baroque pearl specimen floating inside the sculptural arc (high subdivision for 2.2x loupe)
  function buildBaroquePearlGeometry() {
    const geom = new THREE.SphereGeometry(0.42, 72, 54);
    const pos = geom.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const n =
        Math.sin(v.x * 3.8 + 0.5) * Math.cos(v.y * 3.2 - 0.3) * 0.042 +
        Math.sin(v.z * 5.1 + v.y * 2.4) * 0.022 +
        Math.cos(v.x * 2.1 - v.z * 2.9) * 0.026;
      v.multiplyScalar(1 + n);
      v.y *= 1.11;
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    geom.computeVertexNormals();
    return geom;
  }

  const pearlMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#f7f2ea'),
    metalness: 0.06,
    roughness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    iridescence: 0.95,
    iridescenceIOR: 1.44,
    sheen: 0.45,
    sheenColor: new THREE.Color('#ffd9cc'),
    envMapIntensity: 1.45,
    transparent: true,
    opacity: 1,
  });
  const pearlMesh = new THREE.Mesh(buildBaroquePearlGeometry(), pearlMat);
  pearlMesh.position.set(0.18, -0.08, 0.35);
  heroGroup.add(pearlMesh);

  // Delicate orbital measurement ring around specimen
  const ringMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#ece6db'),
    transparent: true,
    opacity: 0.14,
  });
  const ringMesh = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.004, 8, 128), ringMat);
  ringMesh.rotation.set(Math.PI * 0.38, -0.3, 0.2);
  heroGroup.add(ringMesh);

  // Subtle spatial dust motes (restraint: ~140 motes, zero noisy clutter)
  const dustCount = window.innerWidth < 860 ? 70 : 140;
  const dustPos = new Float32Array(dustCount * 3);
  const dustPhase = new Float32Array(dustCount);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3 + 0] = (Math.random() - 0.5) * 14;
    dustPos[i * 3 + 1] = (Math.random() - 0.5) * 9;
    dustPos[i * 3 + 2] = -2 - Math.random() * 7;
    dustPhase[i] = Math.random() * Math.PI * 2;
  }
  const dustGeom = new THREE.BufferGeometry();
  dustGeom.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    color: new THREE.Color('#efe9de'),
    size: 0.032,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
  });
  const dustPoints = new THREE.Points(dustGeom, dustMat);
  scene.add(dustPoints);

  // ------------------------------------------------------------------
  // 2. 3D Floating Glass Film Slate (Section 01 live VideoTexture showcase)
  // ------------------------------------------------------------------
  const slateGroup = new THREE.Group();
  slateGroup.visible = false;
  scene.add(slateGroup);

  const slateBezelMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#13151a'),
    metalness: 0.85,
    roughness: 0.2,
    clearcoat: 0.7,
    envMapIntensity: 1.25,
    transparent: true,
    opacity: 0,
  });
  const slateBezel = new THREE.Mesh(new RoundedBoxGeometry(1.78, 3.12, 0.08, 4, 0.04), slateBezelMat);
  slateGroup.add(slateBezel);

  const slateScreenMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#ffffff'),
    transparent: true,
    opacity: 0,
  });
  const slateScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 2.88), slateScreenMat);
  slateScreen.position.z = 0.042;
  slateGroup.add(slateScreen);

  const slateGlassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ffffff'),
    metalness: 0.05,
    roughness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const slateGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.68, 2.96), slateGlassMat);
  slateGlass.position.z = 0.048;
  slateGroup.add(slateGlass);

  // ------------------------------------------------------------------
  // 3. GPU Optical Loupe Post-Pass (WebGLRenderTarget)
  // ------------------------------------------------------------------
  const rt = new THREE.WebGLRenderTarget(1, 1, {
    type: THREE.HalfFloatType,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
  });
  const postScene = new THREE.Scene();
  const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const postUniforms = {
    tScene: { value: rt.texture },
    uMousePx: { value: new THREE.Vector2(0.5, 0.5) },
    uRes: { value: new THREE.Vector2(1, 1) },
    uRadius: { value: 148 },
    uLoupe: { value: 0 },
  };
  const postMat = new THREE.ShaderMaterial({
    uniforms: postUniforms,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    toneMapped: true,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D tScene;
      uniform vec2 uMousePx;
      uniform vec2 uRes;
      uniform float uRadius;
      uniform float uLoupe;
      varying vec2 vUv;

      void main() {
        vec4 base = texture2D(tScene, vUv);
        if (uLoupe < 0.01) {
          gl_FragColor = base;
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          return;
        }

        vec2 fragPx = vUv * uRes;
        vec2 delta = fragPx - uMousePx;
        float dist = length(delta);
        float r = uRadius * uLoupe;

        if (dist < r) {
          float rn = dist / max(r, 1.0);
          // Optical barrel magnification (~2.15x at center)
          float zoom = mix(0.45, 0.62, rn * rn);
          vec2 samplePx = uMousePx + delta * zoom;
          vec2 uvM = clamp(samplePx / uRes, 0.001, 0.999);

          // Subtle prismatic edge dispersion guarded by alpha to avoid RGB border artifacts
          vec2 dir = dist > 0.001 ? delta / dist : vec2(0.0);
          float disp = pow(rn, 2.4) * 0.0038 * uLoupe;
          vec4 cR = texture2D(tScene, clamp(uvM + dir * disp, 0.001, 0.999));
          vec4 cG = texture2D(tScene, uvM);
          vec4 cB = texture2D(tScene, clamp(uvM - dir * disp, 0.001, 0.999));

          float edgeGuard = min(cR.a, min(cG.a, cB.a));
          vec3 splitRgb = vec3(cR.r, cG.g, cB.b);
          vec3 lensRgb = mix(cG.rgb, splitRgb, edgeGuard);
          float lensA = max(cG.a, 0.14 * uLoupe);

          // Subtle glass sheen & crisp hairline lens rim
          float rimGlow = smoothstep(0.86, 0.988, rn) * 0.2;
          float topSheen = smoothstep(0.45, 0.95, -dir.y * rn) * 0.06;
          lensRgb = mix(lensRgb, vec3(0.95, 0.92, 0.87), rimGlow + topSheen);

          float ring = smoothstep(r - 1.6, r - 0.5, dist) * (1.0 - smoothstep(r - 0.5, r + 0.7, dist));
          lensRgb = mix(lensRgb, vec3(0.95, 0.92, 0.87), ring * 0.88);
          lensA = max(lensA, ring * 0.88);

          gl_FragColor = vec4(mix(base.rgb, lensRgb, uLoupe), mix(base.a, lensA, uLoupe));
        } else {
          // Soft outer ring shadow
          float halo = exp(-max(0.0, dist - r) * 0.14) * 0.16 * uLoupe;
          gl_FragColor = vec4(base.rgb * (1.0 - halo * 0.5), base.a);
        }

        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const postQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat);
  postScene.add(postQuad);

  // ------------------------------------------------------------------
  // 4. Interaction & State Management
  // ------------------------------------------------------------------
  const texLoader = new THREE.TextureLoader();
  const posterCache = new Map();
  let activeVideoTex = null;
  let activeVideoEl = null;
  let slateTargetOpacity = 0;
  let slateOpacity = 0;

  const preloadPosters = (urls = []) => {
    urls.forEach((url) => {
      if (!url || posterCache.has(url)) return;
      const tex = texLoader.load(url);
      tex.colorSpace = THREE.SRGBColorSpace;
      posterCache.set(url, tex);
    });
  };

  const setSlateMedia = (posterUrl, videoEl = null) => {
    if (!posterUrl && !videoEl) {
      slateTargetOpacity = 0;
      return;
    }
    slateTargetOpacity = 1;

    if (videoEl && videoEl !== activeVideoEl) {
      if (activeVideoTex) {
        activeVideoTex.dispose();
        activeVideoTex = null;
      }
      activeVideoEl = videoEl;
    }

    if (videoEl && videoEl.readyState >= 2) {
      if (!activeVideoTex) {
        activeVideoTex = new THREE.VideoTexture(videoEl);
        activeVideoTex.colorSpace = THREE.SRGBColorSpace;
        activeVideoTex.minFilter = THREE.LinearFilter;
        activeVideoTex.magFilter = THREE.LinearFilter;
      }
      if (slateScreenMat.map !== activeVideoTex) {
        slateScreenMat.map = activeVideoTex;
        slateScreenMat.needsUpdate = true;
      }
      return;
    }

    if (posterUrl) {
      let tex = posterCache.get(posterUrl);
      if (!tex) {
        tex = texLoader.load(posterUrl);
        tex.colorSpace = THREE.SRGBColorSpace;
        posterCache.set(posterUrl, tex);
      }
      if (slateScreenMat.map !== tex) {
        slateScreenMat.map = tex;
        slateScreenMat.needsUpdate = true;
      }
    }
  };

  let w = 1;
  let h = 1;
  const resize = () => {
    w = Math.max(1, window.innerWidth);
    h = Math.max(1, window.innerHeight);
    const pr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(pr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    rt.setSize(Math.round(w * pr), Math.round(h * pr));
    postUniforms.uRes.value.set(w * pr, h * pr);
    postUniforms.uRadius.value = (w < 860 ? 102 : 148) * pr;
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });

  // Pointer tracking + drag-to-orbit hero specimen
  let tx = 0;
  let ty = 0;
  let mx = 0;
  let my = 0;
  let mousePxX = w * 0.62;
  let mousePxY = h * 0.48;
  let dragYaw = 0;
  let dragPitch = 0;
  let targetDragYaw = 0;
  let targetDragPitch = 0;
  let dragging = false;
  let lastDragX = 0;
  let lastDragY = 0;

  window.addEventListener(
    'pointerdown',
    (e) => {
      mousePxX = e.clientX;
      mousePxY = e.clientY;
      if (e.button !== 0) return;
      if (e.target.closest('a, button, input, [role="dialog"], .flow__zone, .work__row, .reel__item, .sys-card')) {
        return;
      }
      if (window.scrollY > window.innerHeight * 0.8) return;
      dragging = true;
      lastDragX = e.clientX;
      lastDragY = e.clientY;
    },
    { passive: true },
  );

  window.addEventListener(
    'pointermove',
    (e) => {
      tx = (e.clientX / Math.max(1, w)) * 2 - 1;
      ty = (e.clientY / Math.max(1, h)) * 2 - 1;
      mousePxX = e.clientX;
      mousePxY = e.clientY;

      if (dragging) {
        const dx = e.clientX - lastDragX;
        const dy = e.clientY - lastDragY;
        lastDragX = e.clientX;
        lastDragY = e.clientY;
        targetDragYaw += dx * 0.008;
        targetDragPitch = Math.max(-0.85, Math.min(0.85, targetDragPitch + dy * 0.006));
      }
    },
    { passive: true },
  );

  window.addEventListener(
    'pointerup',
    () => {
      dragging = false;
    },
    { passive: true },
  );

  let scrollState = {
    heroProgress: 0,
    filmProgress: 0,
    paperMix: 0,
    footerProgress: 0,
  };
  let targetLoupe = 0;
  let currentLoupe = 0;
  let accentTarget = new THREE.Color('#e2452a');
  let accentCurrent = new THREE.Color('#e2452a');

  const renderOnce = () => {
    const pr = renderer.getPixelRatio();
    postUniforms.uLoupe.value = currentLoupe;
    postUniforms.uMousePx.value.set(mousePxX * pr, (h - mousePxY) * pr);
    if (currentLoupe > 0.01) {
      renderer.setRenderTarget(rt);
      renderer.clear();
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.render(postScene, postCam);
    } else {
      renderer.setRenderTarget(null);
      renderer.render(scene, camera);
    }
  };

  const setScrollState = (next) => {
    scrollState = { ...scrollState, ...next };
    if (reduced) renderOnce();
  };

  const setLoupe = (on) => {
    targetLoupe = on ? 1 : 0;
    if (reduced) {
      currentLoupe = targetLoupe;
      renderOnce();
    }
  };

  const setAccent = (hex) => {
    accentTarget.set(hex);
  };

  // Render loop
  const clock = new THREE.Clock();
  let raf = 0;
  let prevElapsed = 0;

  const tick = () => {
    if (!reduced) raf = requestAnimationFrame(tick);

    const t = clock.getElapsedTime();
    const dt = Math.min(0.06, Math.max(0.008, t - prevElapsed));
    prevElapsed = t;
    const pr = renderer.getPixelRatio();

    const kSlow = 1 - Math.exp(-5.0 * dt);
    const kMed = 1 - Math.exp(-9.0 * dt);
    const kFast = 1 - Math.exp(-15.0 * dt);

    mx += (tx - mx) * kSlow;
    my += (ty - my) * kSlow;
    dragYaw += (targetDragYaw - dragYaw) * kMed;
    dragPitch += (targetDragPitch - dragPitch) * kMed;
    if (!dragging) {
      const decay = Math.exp(-0.5 * dt);
      targetDragYaw *= decay;
      targetDragPitch *= decay;
    }

    currentLoupe += (targetLoupe - currentLoupe) * kFast;
    postUniforms.uLoupe.value = currentLoupe;
    postUniforms.uMousePx.value.set(mousePxX * pr, (h - mousePxY) * pr);

    accentCurrent.lerp(accentTarget, kMed);
    filamentMat.color.copy(accentCurrent);
    filamentMat.emissive.copy(accentCurrent);
    rimLight.color.copy(accentCurrent);
    cursorLight.color.copy(accentCurrent);

    // Responsive positioning for Hero sculptural group (Hero only; keep About/Footer razor-clean)
    const isDesktop = w >= 900;
    const showSlate3D = w >= 960;
    const halfH0 = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    const halfW0 = halfH0 * camera.aspect;
    const heroX = isDesktop ? 0.38 * halfW0 : 0.0;
    const heroY = isDesktop ? 0.04 : -1.02;
    const heroScale = isDesktop ? Math.min(1.0, halfW0 * 0.22) : 0.46;

    const hp = scrollState.heroProgress;
    const fp = scrollState.filmProgress;
    const pm = scrollState.paperMix;

    // Smooth fade out after Hero so About and Footer typography have clean contrast
    const heroVisibility = Math.max(0, 1 - hp * 1.25) * (1 - pm);
    heroGroup.visible = heroVisibility > 0.015;
    if (heroGroup.visible) {
      const s = heroScale * (1 - hp * 0.22);
      heroGroup.scale.setScalar(s);
      heroGroup.position.set(
        heroX - hp * 0.35 + mx * 0.16,
        heroY + Math.sin(t * 0.7) * 0.07 + hp * 0.95 - my * 0.11,
        -hp * 2.0,
      );
      heroGroup.rotation.y = dragYaw + mx * 0.24 + t * 0.14;
      heroGroup.rotation.x = dragPitch + my * 0.14 + Math.sin(t * 0.45) * 0.06;

      pearlMesh.position.y = -0.08 + Math.sin(t * 1.1) * 0.05;
      pearlMesh.rotation.y = t * 0.28;
      ringMesh.rotation.z = 0.2 + t * 0.09;

      const op = Math.min(1, heroVisibility);
      ribbonMat.opacity = op;
      pearlMat.opacity = op;
      filamentMat.opacity = op * 0.95;
      ringMat.opacity = op * 0.14;
    }

    // 3D Floating Film Slate in Section 01 (mathematically parked in right-hand showcase column ~79% across)
    if (activeVideoEl && activeVideoEl.readyState >= 2) {
      if (!activeVideoTex) {
        activeVideoTex = new THREE.VideoTexture(activeVideoEl);
        activeVideoTex.colorSpace = THREE.SRGBColorSpace;
        activeVideoTex.minFilter = THREE.LinearFilter;
        activeVideoTex.magFilter = THREE.LinearFilter;
      }
      if (slateScreenMat.map !== activeVideoTex) {
        slateScreenMat.map = activeVideoTex;
        slateScreenMat.needsUpdate = true;
      }
      activeVideoTex.needsUpdate = true;
    }

    const desiredSlateVis = showSlate3D ? slateTargetOpacity * fp * (1 - pm) : 0;
    slateOpacity += (desiredSlateVis - slateOpacity) * kMed;
    slateGroup.visible = slateOpacity > 0.02;
    if (slateGroup.visible) {
      const slateZ = 0.4 + slateOpacity * 0.45;
      const slateHalfW = Math.tan((camera.fov * Math.PI) / 360) * (camera.position.z - slateZ) * camera.aspect;
      const slateX = 0.58 * slateHalfW;
      const slateBaseScale = Math.min(0.86, (slateHalfW * 0.31) / 0.89);
      slateGroup.position.set(
        slateX + mx * 0.11,
        0.26 - my * 0.08 + Math.sin(t * 0.85) * 0.03,
        slateZ,
      );
      slateGroup.rotation.y = -0.22 + mx * 0.14;
      slateGroup.rotation.x = my * 0.07;
      slateGroup.scale.setScalar(slateBaseScale * (0.9 + slateOpacity * 0.1));

      slateBezelMat.opacity = slateOpacity;
      slateScreenMat.opacity = slateOpacity;
      slateGlassMat.opacity = slateOpacity * 0.15;
    }

    // Dynamic lighting glides with pointer
    cursorLight.position.set(mx * 4.5 + 1.2, -my * 3.2 + 0.8, 4.4);
    warmSpot.position.set(-mx * 3.0 - 0.8, my * 2.5 + 2.2, 5.2);

    // Subtle dust motion
    dustMat.opacity = 0.22 * (1 - pm * 0.92);
    dustPoints.rotation.y = t * 0.015 + mx * 0.04;
    dustPoints.rotation.x = my * 0.03;

    camera.position.x += (mx * 0.22 - camera.position.x) * 0.05;
    camera.position.y += (-my * 0.15 + 0.05 - camera.position.y) * 0.05;
    camera.lookAt(0, 0, 0);

    renderOnce();
  };

  if (reduced) {
    heroGroup.position.set(w >= 900 ? Math.min(1.85, camera.aspect * 1.14) : 0.12, w >= 900 ? 0.08 : -1.02, 0);
    heroGroup.scale.setScalar(w >= 900 ? 1.0 : 0.46);
    camera.lookAt(0, 0, 0);
    renderOnce();
  } else {
    tick();
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
    } else if (!reduced) {
      cancelAnimationFrame(raf);
      tick();
    }
  });

  return {
    renderer,
    scene,
    camera,
    preloadPosters,
    setScrollState,
    setSlateMedia,
    setLoupe,
    setAccent,
  };
}
