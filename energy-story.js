import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js";

// --- Hero builder copied from energy-world.js so the preview stays standalone ---
const mat = (color, roughness = 0.72, metalness = 0.02, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });

function box(parent, size, material, position, rotation = [0, 0, 0]) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...position);
  mesh.rotation.set(...rotation);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function sphere(parent, radius, material, position, scale = [1, 1, 1], segments = 16) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, segments, Math.max(8, segments - 4)), material);
  mesh.position.set(...position);
  mesh.scale.set(...scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function cylinder(parent, radiusTop, radiusBottom, height, material, position, rotation = [0, 0, 0], segments = 10) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments), material);
  mesh.position.set(...position);
  mesh.rotation.set(...rotation);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function roundedLabel(name) {
  const canvas = document.createElement("canvas");
  canvas.width = 320; canvas.height = 88;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "rgba(255,255,255,.93)";
  ctx.beginPath(); ctx.roundRect(10, 10, 300, 68, 24); ctx.fill();
  ctx.fillStyle = "#174a37"; ctx.font = "bold 37px system-ui, sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(name, 160, 46);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false }));
  sprite.scale.set(1.17, 0.32, 1);
  sprite.position.set(0, 2.7, 0);
  return sprite;
}

function makeHero(id, name, x, phase) {
  const root = new THREE.Group();
  root.position.set(x, 0, 0.7);
  root.userData.heroId = id;

  const robot = id === "bip";
  const skin = mat(id === "soli" ? 0xf6c49a : 0xf2bd96);
  const hairColor = mat(id === "soli" ? 0x81502f : 0x344c55);
  const coatColor = mat(id === "toki" ? 0xee8245 : id === "soli" ? 0xf5bd45 : 0x72b5d5, 0.48);
  const pantsColor = mat(id === "soli" ? 0x286e66 : 0x31565e);
  const dark = mat(0x24434c, 0.5);
  const gold = mat(0xffd864, 0.45, 0.1, { emissive: 0x8c5b11, emissiveIntensity: 0.15 });
  const metal = mat(0xdaf3fb, 0.35, 0.42);
  const screen = mat(0x13294e, 0.3, 0.18, { emissive: 0x102547, emissiveIntensity: 0.22 });

  // Feet and legs pivot from the hips so the walk cycle has clear movement.
  const legs = [];
  for (const side of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.2, 0.75, 0);
    root.add(pivot);
    const legMaterial = robot ? metal : pantsColor;
    cylinder(pivot, 0.13, 0.16, 0.55, legMaterial, [0, -0.28, 0], [0, 0, 0], 12);
    sphere(pivot, 0.14, legMaterial, [0, -0.53, 0], [1, 0.8, 0.9], 12);
    box(pivot, [0.34, 0.16, 0.42], dark, [0.02, -0.63, 0.1]);
    legs.push(pivot);
  }

  // Jacket/body.
  if (robot) {
    box(root, [0.78, 0.68, 0.48], coatColor, [0, 1.18, 0]);
    box(root, [0.55, 0.16, 0.1], metal, [0, 0.79, 0.04]);
    sphere(root, 0.14, gold, [0, 1.2, 0.3], [1, 1, 0.35], 12);
  } else {
    cylinder(root, 0.37, 0.47, 0.78, coatColor, [0, 1.2, 0], [0, 0, 0], 12);
    cylinder(root, 0.38, 0.38, 0.12, dark, [0, 0.82, 0], [0, 0, 0], 12);
    cylinder(root, 0.12, 0.12, 0.22, skin, [0, 1.68, 0], [0, 0, 0], 10);
    if (id === "soli") {
      const collar = mat(0xffe7a0);
      sphere(root, 0.19, collar, [0, 1.48, 0.1], [1.3, 0.38, 0.7], 12);
    } else {
      box(root, [0.12, 0.48, 0.035], dark, [0, 1.18, 0.43]);
    }
    sphere(root, 0.12, gold, [0.2, 1.26, 0.42], [1, 1, 0.35], 12);
  }

  const arms = [];
  for (const side of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * (robot ? 0.46 : 0.43), 1.48, 0);
    root.add(pivot);
    const armMaterial = robot ? metal : skin;
    cylinder(pivot, 0.12, 0.15, 0.48, armMaterial, [side * 0.03, -0.25, 0], [0, 0, side * -0.08], 12);
    sphere(pivot, 0.13, armMaterial, [side * 0.03, -0.51, 0.03], [1, 0.95, 0.8], 12);
    if (robot) {
      box(pivot, [0.24, 0.17, 0.24], coatColor, [side * 0.03, -0.16, 0]);
    } else {
      sphere(pivot, 0.17, coatColor, [side * 0.03, -0.13, 0], [1, 1.25, 0.95], 12);
    }
    arms.push(pivot);
  }

  // Head and distinctive, original character styling.
  const head = new THREE.Group();
  head.position.set(0, 1.99, 0);
  root.add(head);
  if (robot) {
    sphere(head, 0.43, metal, [0, 0, 0], [1.05, 0.95, 0.85], 20);
    box(head, [0.58, 0.3, 0.06], screen, [0, -0.02, 0.34]);
    box(head, [0.085, 0.095, 0.04], mat(0xf1fbff, 0.3, 0, { emissive: 0xb8edff, emissiveIntensity: 0.7 }), [-0.14, 0.02, 0.39]);
    box(head, [0.085, 0.095, 0.04], mat(0xf1fbff, 0.3, 0, { emissive: 0xb8edff, emissiveIntensity: 0.7 }), [0.14, 0.02, 0.39]);
    box(head, [0.12, 0.045, 0.04], mat(0xf1fbff, 0.3), [0, -0.12, 0.39]);
    cylinder(head, 0.025, 0.025, 0.27, dark, [0, 0.49, 0], [0, 0, 0], 8);
    sphere(head, 0.09, gold, [0, 0.63, 0], [1, 0.48, 1], 12);
    for (const side of [-1, 1]) {
      cylinder(head, 0.12, 0.12, 0.16, coatColor, [side * 0.44, 0, 0], [0, 0, Math.PI / 2], 12);
    }
  } else {
    sphere(head, 0.39, skin, [0, 0, 0], [1, 1.05, 0.92], 20);
    sphere(head, 0.4, hairColor, [0, 0.19, -0.04], [1.02, 0.56, 1], 14);
    for (let i = 0; i < 5; i++) {
      const angle = -Math.PI * 0.85 + i * (Math.PI * 0.42);
      const spike = new THREE.Mesh(new THREE.ConeGeometry(id === "soli" ? 0.13 : 0.16, id === "soli" ? 0.34 : 0.42, 7), hairColor);
      spike.position.set(Math.sin(angle) * 0.29, 0.36 + (i === 2 ? 0.04 : 0), Math.cos(angle) * 0.16 - 0.03);
      spike.rotation.z = -Math.sin(angle) * 0.48;
      spike.rotation.x = Math.cos(angle) * 0.28;
      spike.castShadow = true; head.add(spike);
    }
    const eyeMat = mat(0x163547, 0.38);
    sphere(head, 0.045, eyeMat, [-0.13, -0.035, 0.35], [0.75, 1.3, 0.7], 10);
    sphere(head, 0.045, eyeMat, [0.13, -0.035, 0.35], [0.75, 1.3, 0.7], 10);
    sphere(head, 0.04, mat(0xa54f42), [0, -0.2, 0.34], [1.6, 0.35, 0.5], 10);
    if (id === "toki") {
      box(head, [0.7, 0.12, 0.11], dark, [0, 0.12, 0.31]);
      box(head, [0.17, 0.07, 0.035], metal, [0, 0.12, 0.38]);
      sphere(head, 0.12, hairColor, [-0.37, -0.05, -0.08], [0.55, 1.5, 0.55], 10);
    } else {
      sphere(head, 0.14, hairColor, [0.38, -0.04, -0.02], [0.65, 1.6, 0.8], 12);
      box(head, [0.56, 0.1, 0.08], gold, [0, 0.1, 0.3]);
    }
  }

  if (id === "toki") {
    const boltShape = new THREE.Shape();
    boltShape.moveTo(-0.12, 0.13); boltShape.lineTo(0.02, 0.13); boltShape.lineTo(-0.04, 0.01);
    boltShape.lineTo(0.12, 0.01); boltShape.lineTo(-0.08, -0.18); boltShape.lineTo(-0.03, -0.04); boltShape.lineTo(-0.16, -0.04);
    const bolt = new THREE.Mesh(new THREE.ShapeGeometry(boltShape), gold);
    bolt.position.set(0, 1.25, 0.46); root.add(bolt);
  } else if (id === "soli") {
    const badge = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.025, 7, 20), gold);
    badge.position.set(0, 1.24, 0.45); root.add(badge);
  }

  // Added costume layers and role-specific equipment for clearer 3D silhouettes.
  const heroTrim = mat(id === "toki" ? 0x77c9b1 : id === "soli" ? 0xffe9a6 : 0x8eeaff, 0.42, 0.08);
  const packMaterial = id === "soli" ? mat(0x216687, 0.35, 0.2) : id === "bip" ? metal : dark;
  const pack = new THREE.Group();
  pack.position.set(0, 1.28, -0.36);
  root.add(pack);
  box(pack, [0.53, 0.52, 0.26], packMaterial, [0, 0, 0]);
  box(pack, [0.44, 0.11, 0.29], id === "soli" ? coatColor : heroTrim, [0, 0.24, 0.01]);
  if (id === "soli") {
    box(pack, [0.34, 0.24, 0.035], packMaterial, [0, -0.03, -0.15]);
    for (let i = 0; i < 3; i++) box(pack, [0.02, 0.22, 0.012], heroTrim, [-0.1 + i * 0.1, -0.03, -0.175]);
  } else if (id === "bip") {
    box(pack, [0.2, 0.13, 0.035], gold, [0, -0.04, -0.15]);
  }

  for (const side of [-1, 1]) {
    sphere(root, 0.18, id === "bip" ? metal : coatColor, [side * 0.34, 1.47, 0.02], [1.1, 0.82, 0.9], 12);
    if (id !== "bip") box(root, [0.18, 0.18, 0.17], dark, [side * 0.38, 0.91, 0.16]);
  }
  arms.forEach((arm, index) => {
    cylinder(arm, 0.145, 0.145, 0.085, heroTrim, [index === 0 ? -0.03 : 0.03, -0.43, 0.015], [0, 0, 0], 10);
  });
  if (id === "toki") {
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.055, 8, 20), heroTrim);
    scarf.rotation.x = Math.PI / 2; scarf.position.set(0, 1.62, 0.02); root.add(scarf);
    box(root, [0.12, 0.32, 0.045], heroTrim, [0.15, 1.43, 0.45], [0, 0, -0.25]);
  } else if (id === "soli") {
    sphere(head, 0.16, hairColor, [0.4, -0.34, -0.02], [0.72, 1.45, 0.82], 12);
    sphere(head, 0.13, hairColor, [0.48, -0.64, -0.03], [1, 1.15, 0.9], 12);
    for (let i = 0; i < 4; i++) {
      const ray = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.11, 0.035), heroTrim);
      const a = i * Math.PI / 2;
      ray.position.set(Math.cos(a) * 0.18, 1.24 + Math.sin(a) * 0.18, 0.46);
      ray.rotation.z = -a; root.add(ray);
    }
  } else {
    for (const side of [-1, 1]) {
      sphere(root, 0.075, heroTrim, [side * 0.39, 1.36, 0.28], [1, 1, 0.5], 10);
    }
  }

  const coreMaterial = mat(id === "bip" ? 0x82e9ff : 0xffdf79, 0.24, 0.12, {
    emissive: id === "bip" ? 0x1598be : 0xb47720,
    emissiveIntensity: 0.6
  });
  const energyCore = sphere(root, 0.09, coreMaterial, [0, id === "bip" ? 1.2 : 1.08, id === "bip" ? 0.39 : 0.5], [1, 1, 0.48], 14);
  const coreRing = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.02, 7, 22), heroTrim);
  coreRing.position.copy(energyCore.position); root.add(coreRing);
  root.add(roundedLabel(name));
  root.traverse((obj) => { if (obj.isMesh || obj.isSprite) obj.userData.heroId = id; });
  return { id, robot: id === "bip", root, arms, legs, head, energyCore, x, phase };
}

// =====================================================================
// «Вечер в Энерго-долине» — mini story game with Токи, Солли и Бип.
// Walk with WASD / arrows or tap the ground, press E / Space (or the
// on-screen button) near the glowing marker to do the energy action.
// =====================================================================

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = (k) => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
const angleLerp = (a, b, k) => {
  let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * k;
};

const BOUNDS = { minX: -7.0, maxX: 7.4, minZ: -2.0, maxZ: 3.6 };

const CHAPTERS = [
  {
    hero: "toki",
    title: "Глава 1 · Токи и забытый свет",
    intro: "Токи: «В пустой комнате горит старая лампа накаливания. Она греет воздух больше, чем светит. Пойдём, заменим её!»",
    goal: "Доведи Токи до горящей лампы в доме",
    action: "Заменить лампу на LED",
    done: "Готово! Светодиодная лампа тратит как минимум на 75% меньше энергии при том же свете.",
    spot: [-5.0, -0.7], face: Math.PI,
    gesture: "reach"
  },
  {
    hero: "soli",
    title: "Глава 2 · Солли и пыльная панель",
    intro: "Солли: «На солнечной панели слой пыли и снега — солнце почти не доходит до элементов. Надо её очистить!»",
    goal: "Отведи Солли к солнечной панели во дворе",
    action: "Протереть панель",
    done: "Чисто! Панель снова ловит солнце, энергия пошла в батарею дома.",
    spot: [4.9, 0.25], face: Math.PI,
    gesture: "wipe"
  },
  {
    hero: "bip",
    title: "Глава 3 · Бип и «спящий» телевизор",
    intro: "Бип: «Бип-бип! Телевизор выключен, но красный огонёк горит. Режим ожидания тянет ток круглые сутки!»",
    goal: "Приведи Бипа к розетке у телевизора",
    action: "Выдернуть вилку",
    done: "Вилка выдернута — режим ожидания больше не тратит энергию впустую.",
    spot: [-2.75, -1.65], face: Math.PI,
    gesture: "pull"
  }
];
// Conditional "home losses" scale for the HUD. Illustrative only, not a measurement.
const LOSS_STEPS = [100, 68, 47, 31];

function canvasSprite(draw, w, h, scale) {
  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  draw(canvas.getContext("2d"));
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  sprite.scale.set(...scale);
  return sprite;
}

function markerSprite() {
  return canvasSprite((ctx) => {
    ctx.fillStyle = "#d9f36a"; ctx.strokeStyle = "#0f503e"; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(64, 64, 52, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#0f503e"; ctx.font = "900 76px system-ui, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("!", 64, 70);
  }, 128, 128, [0.55, 0.55, 1]);
}

function sparkleTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,240,1)"); g.addColorStop(0.35, "rgba(255,236,140,.85)"); g.addColorStop(1, "rgba(255,220,90,0)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildWorld(scene) {
  scene.background = new THREE.Color(0xf3dcc0);
  scene.fog = new THREE.Fog(0xf3dcc0, 20, 40);
  // Тёмная тема сайта: небо темнее (сумерки), светлая — как было.
  const applyThemeSky = () => { const c = document.documentElement.getAttribute("data-theme") === "dark" ? 0x3a3346 : 0xf3dcc0; scene.background.setHex(c); scene.fog.color.setHex(c); };
  applyThemeSky(); window.addEventListener("edkg-themechange", applyThemeSky);

  scene.add(new THREE.HemisphereLight(0xfff1df, 0x5d7a52, 1.45));
  const sun = new THREE.DirectionalLight(0xffd9a3, 2.1);
  sun.position.set(7, 8, 6); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 9, bottom: -7 });
  scene.add(sun);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(44, 30), mat(0x8fbf74));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.name = "ground";
  scene.add(ground);

  // Mountains and evening sun.
  const pal = [0x86a998, 0x739a88, 0x95b5a3];
  for (let i = 0; i < 7; i++) {
    const h = 4 + (i % 3) * 0.8, x = -12 + i * 4;
    const m = new THREE.Mesh(new THREE.ConeGeometry(2.8, h, 5), mat(pal[i % 3]));
    m.position.set(x, h / 2 - 0.2, -8 - (i % 2) * 1.4); m.rotation.y = i * 0.4; scene.add(m);
    if (i % 2 === 0) {
      const cap = new THREE.Mesh(new THREE.ConeGeometry(1.1, 1.4, 5), mat(0xf4f1ea));
      cap.position.set(x, h - 0.75, -8); cap.rotation.y = i * 0.4; scene.add(cap);
    }
  }
  sphere(scene, 0.8, mat(0xffc778, 0.4, 0, { emissive: 0xff9f43, emissiveIntensity: 0.9 }), [6.5, 4.6, -9]);

  // Cutaway house: floor, back + left walls, back roof slope.
  const house = new THREE.Group(); scene.add(house);
  box(house, [5.2, 0.12, 3.4], mat(0xd9b98c), [-4.9, 0.06, -0.9]);           // floor
  box(house, [5.2, 3.5, 0.2], mat(0xf3e4c4), [-4.9, 1.75, -2.6]);            // back wall
  box(house, [0.2, 3.5, 3.4], mat(0xead6b0), [-7.5, 1.75, -0.9]);            // left wall
  box(house, [5.6, 0.16, 2.5], mat(0x286254), [-4.9, 3.95, -1.75], [-0.42, 0, 0]); // roof slope
  box(house, [5.2, 0.08, 0.06], mat(0x1f4e43), [-4.9, 0.14, 0.8]);           // floor edge
  // Rug, window and shelf for a cosy interior.
  box(house, [1.9, 0.02, 1.2], mat(0x6fb39a), [-5.0, 0.13, -0.8]);
  box(house, [1.0, 0.8, 0.05], mat(0xffffff), [-6.3, 2.0, -2.48]);
  box(house, [0.86, 0.66, 0.04], mat(0xffcf8f, 0.3, 0, { emissive: 0xd8823a, emissiveIntensity: 0.35 }), [-6.3, 2.0, -2.45]);
  box(house, [0.8, 0.06, 0.3], mat(0x9b7351), [-4.0, 2.2, -2.42]);
  box(house, [0.18, 0.26, 0.18], mat(0xf6a34c), [-4.2, 2.36, -2.42]);
  box(house, [0.14, 0.34, 0.14], mat(0x167d5a), [-3.9, 2.4, -2.42]);

  // Hanging lamp (old incandescent → LED).
  const lamp = new THREE.Group(); lamp.position.set(-5.0, 0, -1.0); house.add(lamp);
  cylinder(lamp, 0.012, 0.012, 1.65, mat(0x2d3b38), [0, 3.37, 0], [0, 0, 0], 6);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.26, 18, 1, true), mat(0x0f503e, 0.5, 0.1, { side: THREE.DoubleSide }));
  shade.position.set(0, 2.42, 0); lamp.add(shade);
  const bulbMat = mat(0xffb347, 0.3, 0, { emissive: 0xff8a1f, emissiveIntensity: 1.8 });
  const bulb = sphere(lamp, 0.13, bulbMat, [0, 2.25, 0], [1, 1.15, 1], 16);
  bulb.castShadow = false;
  const lampLight = new THREE.PointLight(0xff9a3d, 9, 6, 1.6);
  lampLight.position.set(0, 2.15, 0); lamp.add(lampLight);
  const heat = canvasSprite((ctx) => {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,150,60,.55)"); g.addColorStop(1, "rgba(255,120,40,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  }, 128, 128, [1.6, 1.6, 1]);
  heat.position.set(0, 2.25, 0); lamp.add(heat);

  // TV on a stand, glowing standby LED, socket with plug + cable.
  const tvGroup = new THREE.Group(); house.add(tvGroup);
  box(tvGroup, [1.3, 0.5, 0.45], mat(0x9b7351), [-3.6, 0.37, -2.15]);
  box(tvGroup, [1.25, 0.72, 0.07], mat(0x1d2a2c, 0.35, 0.3), [-3.6, 1.05, -2.25]);
  box(tvGroup, [1.13, 0.6, 0.02], mat(0x16303a, 0.2, 0.4, { emissive: 0x0b1d24, emissiveIntensity: 0.4 }), [-3.6, 1.05, -2.21]);
  const ledMat = mat(0xff3b30, 0.3, 0, { emissive: 0xff2a1f, emissiveIntensity: 2.2 });
  const led = sphere(tvGroup, 0.03, ledMat, [-3.1, 0.74, -2.2], [1, 1, 1], 8);
  box(tvGroup, [0.22, 0.22, 0.04], mat(0xffffff, 0.4), [-2.75, 0.42, -2.48]);   // socket plate
  const plug = new THREE.Group(); plug.position.set(-2.75, 0.42, -2.44); tvGroup.add(plug);
  box(plug, [0.12, 0.14, 0.12], mat(0x2b3a3a, 0.4), [0, 0, 0.06]);
  const cableMat = mat(0x2b3a3a, 0.5);
  const cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.75, 0.42, -2.32), new THREE.Vector3(-2.8, 0.2, -2.2),
    new THREE.Vector3(-3.0, 0.16, -2.3), new THREE.Vector3(-3.2, 0.6, -2.35)
  ]);
  const cable = new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 20, 0.018, 6, false), cableMat);
  tvGroup.add(cable);

  // Solar panel on a stand in the yard, dust/snow layer on top.
  const solar = new THREE.Group(); solar.position.set(4.9, 0, -0.9); scene.add(solar);
  cylinder(solar, 0.06, 0.08, 1.0, mat(0x5d6f6c, 0.4, 0.5), [-0.6, 0.5, 0.15]);
  cylinder(solar, 0.06, 0.08, 1.0, mat(0x5d6f6c, 0.4, 0.5), [0.6, 0.5, 0.15]);
  const panel = new THREE.Group(); panel.position.set(0, 1.15, 0); panel.rotation.x = 0.75; solar.add(panel);
  const panelMat = mat(0x155275, 0.25, 0.4, { emissive: 0x0a2a3a, emissiveIntensity: 0.1 });
  box(panel, [1.7, 0.06, 1.1], panelMat, [0, 0, 0]);
  for (let i = 1; i < 4; i++) box(panel, [0.012, 0.065, 1.08], mat(0x9be0f2, 0.35, 0.2), [-0.85 + i * 0.425, 0.002, 0]);
  box(panel, [1.68, 0.065, 0.012], mat(0x9be0f2, 0.35, 0.2), [0, 0.002, 0]);
  const dustMat = new THREE.MeshStandardMaterial({ color: 0xe9e1cf, roughness: 1, transparent: true, opacity: 0.88 });
  const dust = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.03, 1.12), dustMat);
  dust.position.y = 0.05; panel.add(dust);
  for (let i = 0; i < 9; i++) {
    const clump = sphere(panel, 0.12, dustMat, [-0.7 + (i % 3) * 0.7 + Math.sin(i) * 0.1, 0.06, -0.35 + Math.floor(i / 3) * 0.35], [1.4, 0.35, 1], 8);
    clump.castShadow = false;
  }

  // Battery by the house and a glowing cable route from the panel.
  const battery = new THREE.Group(); battery.position.set(-1.9, 0, -2.1); scene.add(battery);
  box(battery, [0.55, 0.9, 0.45], mat(0x5ba99a, 0.45), [0, 0.45, 0]);
  const batteryFill = box(battery, [0.3, 0.06, 0.04], mat(0xd9f36a, 0.3, 0, { emissive: 0x9cc23c, emissiveIntensity: 0.8 }), [0, 0.2, 0.24]);
  const routeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(4.9, 0.9, -1.1), new THREE.Vector3(3.6, 0.06, -1.9),
    new THREE.Vector3(0.5, 0.06, -2.3), new THREE.Vector3(-1.6, 0.4, -2.15)
  ]);
  const routeMat = mat(0x7f8f88, 0.4, 0.1, { emissive: 0xf8c44d, emissiveIntensity: 0 });
  const route = new THREE.Mesh(new THREE.TubeGeometry(routeCurve, 40, 0.035, 8, false), routeMat);
  scene.add(route);
  const routeDots = [0, 0.25, 0.5, 0.75].map((offset) => {
    const d = sphere(scene, 0.08, mat(0xfff1a6, 0.22, 0, { emissive: 0xffc83e, emissiveIntensity: 1.4 }), [0, -5, 0], [1, 1, 1], 10);
    d.castShadow = false; d.visible = false; d.userData.offset = offset; return d;
  });

  // Trees, path stones and a fence for the village feel.
  function tree(x, z, s) {
    const t = new THREE.Group(); t.position.set(x, 0, z); t.scale.setScalar(s); scene.add(t);
    cylinder(t, 0.12, 0.18, 0.9, mat(0x76553d), [0, 0.45, 0], [0, 0, 0], 9);
    sphere(t, 0.6, mat(0x6d9f65), [0, 1.15, 0], [0.9, 1.05, 0.9], 12);
    sphere(t, 0.42, mat(0x8ab875), [-0.3, 1.45, 0.06], [0.9, 0.8, 0.85], 12);
  }
  tree(1.6, -2.6, 1.1); tree(7.4, -2.4, 0.95); tree(-8.6, 1.5, 0.9); tree(8.6, 2.6, 1.0);
  for (let i = 0; i < 9; i++) {
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.03, 0.24), mat(0xf0e0b4));
    st.position.set(-2.0 + i * 0.85, 0.02, 1.2 + Math.sin(i * 0.7) * 0.25); st.rotation.y = i * 0.3;
    st.receiveShadow = true; scene.add(st);
  }
  for (let i = 0; i < 10; i++) box(scene, [0.08, 0.6, 0.08], mat(0xc79a6b), [0.2 + i * 0.75, 0.3, -2.9]);
  box(scene, [7, 0.07, 0.05], mat(0xc79a6b), [3.6, 0.48, -2.9]);

  const obstacles = [
    { x: 4.9, z: -0.9, r: 0.7 },   // solar stand
    { x: -3.6, z: -2.1, r: 0.6 }, // TV stand
    { x: -1.9, z: -2.1, r: 0.45 }  // battery
  ];

  return { lamp: { bulb, bulbMat, lampLight, heat, shade }, tv: { ledMat, led, plug, cable }, solar: { dust, dustMat, panelMat },
    battery: { batteryFill }, route: { routeMat, routeDots, routeCurve }, obstacles, ground };
}

function createGame(root) {
  const stage = root.querySelector(".sg-stage");
  const ui = {
    title: root.querySelector("[data-sg-title]"),
    text: root.querySelector("[data-sg-text]"),
    goal: root.querySelector("[data-sg-goal]"),
    action: root.querySelector("[data-sg-action]"),
    start: root.querySelector("[data-sg-start]"),
    overlay: root.querySelector(".sg-overlay"),
    overlayTitle: root.querySelector("[data-sg-overlay-title]"),
    overlayText: root.querySelector("[data-sg-overlay-text]"),
    loss: root.querySelector("[data-sg-loss]"),
    lossValue: root.querySelector("[data-sg-loss-value]"),
    steps: [...root.querySelectorAll("[data-sg-step]")],
    pad: [...root.querySelectorAll("[data-sg-dir]")]
  };

  const width = () => Math.max(stage.clientWidth, 300);
  const height = () => Math.max(stage.clientHeight, 260);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, width() / height(), 0.1, 80);
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.setSize(width(), height(), false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  stage.prepend(renderer.domElement);

  const world = buildWorld(scene);

  // Heroes.
  const heroes = {
    toki: makeHero("toki", "ТОКИ", 0, 0.2),
    soli: makeHero("soli", "СОЛЛИ", 0, 2.3),
    bip: makeHero("bip", "БИП", 0, 4.2)
  };
  const startPos = { toki: [0.2, 1.6], soli: [1.4, 2.1], bip: [2.6, 1.6] };
  Object.values(heroes).forEach((h) => {
    scene.add(h.root);
    h.root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    h.pos = new THREE.Vector2(...startPos[h.id]);
    h.heading = 0; h.speed = 0; h.walkPhase = h.phase; h.gesture = null; h.target = null;
    h.root.scale.setScalar(0.92);
  });

  // Task marker and pulsing ground ring.
  const marker = markerSprite(); scene.add(marker);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.04, 8, 32), mat(0xd9f36a, 0.3, 0, { emissive: 0x9cc23c, emissiveIntensity: 0.9 }));
  ring.rotation.x = Math.PI / 2; scene.add(ring);

  // Sparkle particles.
  const sparkTex = sparkleTexture();
  const sparks = [];
  function burst(origin, count = 18, color = 0xfff3b0) {
    if (reduceMotion) return;
    for (let i = 0; i < count; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkTex, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      s.position.copy(origin); s.scale.setScalar(0.22);
      const a = Math.random() * Math.PI * 2, up = 1.2 + Math.random() * 1.6;
      s.userData = { v: new THREE.Vector3(Math.cos(a) * (0.6 + Math.random()), up, Math.sin(a) * (0.6 + Math.random())), life: 0, max: 0.9 + Math.random() * 0.5 };
      scene.add(s); sparks.push(s);
    }
  }

  // Game state.
  const state = { chapter: -1, phase: "intro", loss: LOSS_STEPS[0], lossShown: LOSS_STEPS[0], solarOn: false, finaleT: 0, autoAct: false };
  const keys = new Set();
  const active = () => state.chapter >= 0 && state.chapter < CHAPTERS.length ? heroes[CHAPTERS[state.chapter].hero] : heroes.toki;
  const chapter = () => CHAPTERS[state.chapter];

  function setHud() {
    ui.steps.forEach((el, i) => {
      el.classList.toggle("is-done", i < state.chapter || state.phase === "finale");
      el.classList.toggle("is-current", i === state.chapter && state.phase !== "finale");
    });
  }

  function startChapter(index) {
    state.chapter = index; state.phase = "play"; state.autoAct = false;
    const c = chapter();
    ui.title.textContent = c.title;
    ui.text.textContent = c.intro;
    ui.goal.textContent = c.goal;
    ui.action.textContent = "E · " + c.action;
    ui.action.hidden = true;
    marker.visible = ring.visible = true;
    Object.values(heroes).forEach((h) => { h.target = null; });
    root.dataset.hero = c.hero;
    setHud();
    stage.focus({ preventScroll: true });
  }

  function startGame() {
    ui.overlay.hidden = true;
    resetWorld();
    startChapter(0);
  }

  function resetWorld() {
    const { lamp, tv, solar, route, battery } = world;
    lamp.bulbMat.color.set(0xffb347); lamp.bulbMat.emissive.set(0xff8a1f); lamp.bulbMat.emissiveIntensity = 1.8;
    lamp.lampLight.color.set(0xff9a3d); lamp.lampLight.intensity = 9; lamp.heat.visible = true; lamp.bulb.scale.set(1, 1.15, 1);
    tv.ledMat.emissiveIntensity = 2.2; tv.ledMat.color.set(0xff3b30); tv.plug.position.z = -2.44; tv.plug.position.y = 0.42; tv.plug.rotation.set(0, 0, 0);
    solar.dustMat.opacity = 0.88; solar.dust.parent.children.forEach((c) => { if (c.material === solar.dustMat) c.visible = true; });
    solar.panelMat.emissiveIntensity = 0.1;
    route.routeMat.emissiveIntensity = 0; route.routeDots.forEach((d) => { d.visible = false; });
    battery.batteryFill.scale.x = 1;
    state.solarOn = false; state.loss = state.lossShown = LOSS_STEPS[0];
    Object.values(heroes).forEach((h) => { h.pos.set(...startPos[h.id]); h.heading = 0; h.gesture = null; h.target = null; });
    state.finaleT = 0;
  }

  // ----- Actions (the payoff of each chapter) -----
  function doAction() {
    if (state.phase !== "play") return;
    const c = chapter(), h = active();
    if (h.pos.distanceTo(new THREE.Vector2(...c.spot)) > 1.0) return;
    state.phase = "acting";
    ui.action.hidden = true;
    marker.visible = ring.visible = false;
    h.target = null;
    h.pos.set(...c.spot);
    h.heading = c.face;
    const dur = reduceMotion ? 0.7 : { reach: 2.0, wipe: 2.6, pull: 1.9 }[c.gesture];
    h.gesture = { type: c.gesture, t: 0, dur, fired: false };
  }

  function applyEffect(type) {
    const { lamp, tv, solar, route } = world;
    if (type === "reach") {
      lamp.bulbMat.color.set(0xf6fdff); lamp.bulbMat.emissive.set(0xd8f6ff); lamp.bulbMat.emissiveIntensity = 1.1;
      lamp.lampLight.color.set(0xf2fbff); lamp.lampLight.intensity = 5; lamp.heat.visible = false;
      lamp.bulb.scale.set(1.1, 0.8, 1.1);
      burst(new THREE.Vector3(-5.0, 2.25, -1.0), 22, 0xe6fbff);
    } else if (type === "wipe") {
      solar.dust.parent.children.forEach((c) => { if (c.material === solar.dustMat) c.visible = false; });
      solar.panelMat.emissiveIntensity = 0.35;
      route.routeMat.emissiveIntensity = 0.7;
      route.routeDots.forEach((d) => { d.visible = true; });
      state.solarOn = true;
      burst(new THREE.Vector3(4.9, 1.6, -0.9), 26);
    } else if (type === "pull") {
      tv.ledMat.emissiveIntensity = 0; tv.ledMat.color.set(0x3b2422);
      burst(new THREE.Vector3(-2.75, 0.6, -2.2), 14, 0xffd0c0);
    }
  }

  function finishChapter() {
    const c = chapter();
    state.loss = LOSS_STEPS[state.chapter + 1];
    ui.text.textContent = c.done;
    ui.goal.textContent = state.chapter < CHAPTERS.length - 1 ? "Следующий герой уже идёт…" : "Все задания выполнены!";
    state.phase = "between";
    setTimeout(() => {
      if (state.chapter < CHAPTERS.length - 1) startChapter(state.chapter + 1);
      else startFinale();
    }, reduceMotion ? 1600 : 2600);
  }

  function startFinale() {
    state.phase = "finale"; state.finaleT = 0;
    marker.visible = ring.visible = false;
    const spots = { toki: [-0.9, 1.4], soli: [0.5, 1.7], bip: [1.9, 1.4] };
    Object.values(heroes).forEach((h) => { h.target = new THREE.Vector2(...spots[h.id]); });
    ui.title.textContent = "Финал · Дом, который экономит";
    ui.text.textContent = "Токи, Солли и Бип: «Три простых шага — и дом тратит заметно меньше. Попробуй так же у себя!»";
    ui.goal.textContent = "Условные потери дома снизились — смотри шкалу справа";
    root.dataset.hero = "";
    setHud();
    setTimeout(() => {
      ui.overlayTitle.textContent = "Миссия выполнена!";
      ui.overlayText.textContent = "Лампа заменена, панель очищена, режим ожидания отключён. Шкала потерь — иллюстрация для игры, а не расчёт для твоего дома: для своих цифр загляни в калькуляторы сайта.";
      ui.start.textContent = "Сыграть ещё раз";
      ui.overlay.hidden = false;
    }, reduceMotion ? 2000 : 4200);
  }

  // ----- Input -----
  const onKeyDown = (e) => {
    const k = e.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d", "ц", "ф", "ы", "в"].includes(k)) {
      keys.add(k); e.preventDefault(); active().target = null; state.autoAct = false;
    }
    if ((k === "e" || k === "у" || k === " " || k === "enter") && state.phase === "play") { e.preventDefault(); doAction(); }
  };
  const onKeyUp = (e) => keys.delete(e.key.toLowerCase());
  stage.addEventListener("keydown", onKeyDown);
  stage.addEventListener("keyup", onKeyUp);
  stage.addEventListener("blur", () => keys.clear());

  const raycaster = new THREE.Raycaster(), pointer = new THREE.Vector2();
  const canvas = renderer.domElement;
  const onPointerDown = (e) => {
    stage.focus({ preventScroll: true });
    if (state.phase !== "play") return;
    const rect = canvas.getBoundingClientRect();
    pointer.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const hitMarker = raycaster.intersectObjects([marker, ring], false)[0];
    const c = chapter(), h = active();
    if (hitMarker) { h.target = new THREE.Vector2(...c.spot); state.autoAct = true; return; }
    const hit = raycaster.intersectObject(world.ground, false)[0];
    if (hit) {
      h.target = new THREE.Vector2(hit.point.x, hit.point.z);
      // Tapping near the task spot also counts as "go and do it".
      state.autoAct = h.target.distanceTo(new THREE.Vector2(...c.spot)) < 1.3;
    }
  };
  canvas.addEventListener("pointerdown", onPointerDown);
  ui.action.addEventListener("click", doAction);
  ui.start.addEventListener("click", startGame);
  const padState = new Set();
  ui.pad.forEach((btn) => {
    const dir = btn.dataset.sgDir;
    const on = (e) => { e.preventDefault(); padState.add(dir); active().target = null; state.autoAct = false; };
    const off = () => padState.delete(dir);
    btn.addEventListener("pointerdown", on);
    ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => btn.addEventListener(ev, off));
  });

  // ----- Movement & animation -----
  const tmp = new THREE.Vector2();
  function moveHero(h, dir, maxSpeed, dt) {
    let speed = 0;
    if (dir.lengthSq() > 0.0001) {
      dir.normalize();
      speed = maxSpeed;
      h.pos.addScaledVector(dir, maxSpeed * dt);
      h.heading = angleLerp(h.heading, Math.atan2(dir.x, dir.y), reduceMotion ? 1 : Math.min(1, dt * 12));
    }
    h.pos.x = clamp(h.pos.x, BOUNDS.minX, BOUNDS.maxX);
    h.pos.y = clamp(h.pos.y, BOUNDS.minZ, BOUNDS.maxZ);
    for (const o of world.obstacles) {
      const dx = h.pos.x - o.x, dz = h.pos.y - o.z, d = Math.hypot(dx, dz), min = o.r + 0.35;
      if (d < min && d > 0.0001) { h.pos.x = o.x + dx / d * min; h.pos.y = o.z + dz / d * min; }
    }
    h.speed = lerp(h.speed, speed, Math.min(1, dt * 10));
  }

  function poseHero(h, t, dt) {
    const k = clamp(h.speed / 2.6, 0, 1);
    h.walkPhase += dt * (4 + h.speed * 3.1);
    const swing = reduceMotion ? 0 : Math.sin(h.walkPhase) * k;
    const breathe = reduceMotion ? 0 : Math.sin(t * 1.9 + h.phase);
    let y = reduceMotion ? 0 : Math.abs(Math.sin(h.walkPhase)) * 0.09 * k + breathe * 0.015 * (1 - k);
    let lean = 0.08 * k;
    let armR = { x: -swing * 0.7, z: -0.12 }, armL = { x: swing * 0.7, z: 0.12 };
    let legR = swing * 0.65, legL = -swing * 0.65;
    let headX = 0, headZ = reduceMotion ? 0 : breathe * 0.03;

    const g = h.gesture;
    if (g) {
      g.t += dt;
      const p = clamp(g.t / g.dur, 0, 1);
      const env = ease(clamp(p / 0.2, 0, 1)) * (1 - ease(clamp((p - 0.82) / 0.18, 0, 1)));
      if (g.type === "reach") {
        // Hop up, right arm reaches the bulb and twists it, left arm balances.
        armR = { x: lerp(armR.x, -2.75, env), z: lerp(-0.12, -0.25 + Math.sin(g.t * 14) * 0.25 * (p > 0.3 && p < 0.75 ? 1 : 0), env) };
        armL = { x: lerp(armL.x, -0.5, env), z: lerp(0.12, 0.7, env) };
        y += Math.max(0, Math.sin(clamp((p - 0.15) / 0.7, 0, 1) * Math.PI)) * 0.22;
        headX = -0.35 * env;
        legR = legL = 0;
        if (!g.fired && p > 0.55) { g.fired = true; applyEffect("reach"); }
      } else if (g.type === "wipe") {
        // Arm forward over the panel, sweeping left and right.
        const sweep = reduceMotion ? 0 : Math.sin(g.t * 9) * 0.55;
        armR = { x: lerp(armR.x, -1.55, env), z: lerp(-0.12, sweep, env) };
        armL = { x: lerp(armL.x, -1.1, env), z: lerp(0.12, -sweep * 0.6 + 0.2, env) };
        lean = 0.18 * env;
        world.solar.dustMat.opacity = 0.88 * (1 - clamp((p - 0.2) / 0.55, 0, 1));
        headX = 0.15 * env;
        if (!g.fired && p > 0.78) { g.fired = true; applyEffect("wipe"); }
      } else if (g.type === "pull") {
        // Crouch, grab the plug, pull it back out of the socket.
        const grab = ease(clamp(p / 0.35, 0, 1)), pull = ease(clamp((p - 0.45) / 0.25, 0, 1));
        const outEnv = 1 - ease(clamp((p - 0.82) / 0.18, 0, 1));
        armR = { x: lerp(-0.1, lerp(-1.35, -0.55, pull), grab * outEnv), z: lerp(-0.12, 0.25, grab * outEnv) };
        armL = { x: lerp(0, -0.4, grab * outEnv), z: lerp(0.12, 0.6, pull * outEnv) };
        lean = (0.28 * grab - 0.2 * pull) * outEnv;
        y -= 0.12 * grab * outEnv;
        legR = legL = 0;
        const plug = world.tv.plug;
        plug.position.z = -2.44 + pull * 0.45; plug.position.y = 0.42 - pull * 0.18 * outEnv; plug.rotation.x = pull * 0.6;
        if (!g.fired && p > 0.6) { g.fired = true; applyEffect("pull"); }
      } else if (g.type === "cheer") {
        const wave = reduceMotion ? 0 : Math.sin(g.t * 10 + h.phase) * 0.35;
        armR = { x: lerp(armR.x, -2.9, env), z: lerp(-0.12, -0.35 + wave, env) };
        armL = { x: lerp(armL.x, -2.9, env), z: lerp(0.12, 0.35 - wave, env) };
        y += reduceMotion ? 0 : Math.abs(Math.sin(g.t * 6 + h.phase)) * 0.28 * env;
        headZ = reduceMotion ? 0 : Math.sin(g.t * 5) * 0.12;
      } else if (g.type === "wave") {
        const wave = reduceMotion ? 0 : Math.sin(g.t * 11) * 0.4;
        armR = { x: lerp(armR.x, -2.6, env), z: lerp(-0.12, -0.5 + wave, env) };
      }
      if (g.t >= g.dur) {
        h.gesture = null;
        if (["reach", "wipe", "pull"].includes(g.type)) {
          if (!g.fired) applyEffect(g.type);
          h.gesture = { type: "wave", t: 0, dur: reduceMotion ? 0.4 : 1.2 };
          finishChapter();
        }
      }
    }

    h.root.position.set(h.pos.x, Math.max(-0.15, y), h.pos.y);
    h.root.rotation.set(lean, h.heading, 0);
    h.arms[0].rotation.set(armR.x, 0, armR.z);
    h.arms[1].rotation.set(armL.x, 0, armL.z);
    h.legs[0].rotation.set(legR, 0, 0);
    h.legs[1].rotation.set(legL, 0, 0);
    h.head.rotation.set(headX, reduceMotion ? 0 : Math.sin(t * 1.3 + h.phase) * 0.12, headZ);
    if (h.energyCore) h.energyCore.material.emissiveIntensity = 0.35 + (h.gesture ? 0.9 : (reduceMotion ? 0.2 : (Math.sin(t * 3 + h.phase) + 1) * 0.2));
  }

  const camPos = new THREE.Vector3(0, 6.5, 11), camLook = new THREE.Vector3(0, 1.2, 0);
  const resizeObserver = new ResizeObserver(() => {
    camera.aspect = width() / height(); camera.updateProjectionMatrix();
    renderer.setSize(width(), height(), false);
  });
  resizeObserver.observe(stage);

  let visible = true;
  const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: 0.05 });
  io.observe(stage);

  const clock = new THREE.Clock();
  let raf = 0;
  function tick() {
    raf = requestAnimationFrame(tick);
    if (!visible || document.hidden) { clock.getDelta(); return; }
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    const lead = active();

    // Leader input.
    if (state.phase === "play") {
      const dir = new THREE.Vector2(0, 0);
      const has = (...ks) => ks.some((k) => keys.has(k));
      if (has("arrowup", "w", "ц") || padState.has("up")) dir.y -= 1;
      if (has("arrowdown", "s", "ы") || padState.has("down")) dir.y += 1;
      if (has("arrowleft", "a", "ф") || padState.has("left")) dir.x -= 1;
      if (has("arrowright", "d", "в") || padState.has("right")) dir.x += 1;
      if (dir.lengthSq() === 0 && lead.target) {
        tmp.copy(lead.target).sub(lead.pos);
        if (tmp.length() > 0.08) dir.copy(tmp); else lead.target = null;
      }
      moveHero(lead, dir, 2.6, dt);
      const near = lead.pos.distanceTo(new THREE.Vector2(...chapter().spot)) < 1.0;
      ui.action.hidden = !near;
      if (near && state.autoAct && !lead.target) { state.autoAct = false; doAction(); }
    } else if (state.phase === "finale") {
      state.finaleT += dt;
      Object.values(heroes).forEach((h) => {
        if (h.target) {
          tmp.copy(h.target).sub(h.pos);
          if (tmp.length() > 0.08) moveHero(h, tmp.clone(), 2.4, dt);
          else { h.target = null; h.heading = angleLerp(h.heading, 0, 1); h.speed = 0; h.gesture = { type: "cheer", t: 0, dur: reduceMotion ? 1 : 3.2 }; }
        } else moveHero(h, new THREE.Vector2(), 0, dt);
      });
    } else {
      moveHero(lead, new THREE.Vector2(), 0, dt);
    }

    // Followers trail behind the leader in a little line.
    if (state.phase !== "finale") {
      const others = Object.values(heroes).filter((h) => h !== lead);
      // Followers stand beside the leader (not between it and the camera).
      const sideSign = lead.pos.x < 2 ? 1 : -1;
      others.forEach((h, i) => {
        const goal = lead.pos.clone().add(new THREE.Vector2(sideSign * (1.3 + i * 1.1), 0.5 - i * 0.3));
        goal.x = clamp(goal.x, BOUNDS.minX, BOUNDS.maxX); goal.y = clamp(goal.y, BOUNDS.minZ, BOUNDS.maxZ);
        tmp.copy(goal).sub(h.pos);
        const d = tmp.length();
        if (d > 0.45 && !h.gesture) moveHero(h, tmp.clone(), Math.min(3.0, 1.2 + d), dt);
        else {
          moveHero(h, new THREE.Vector2(), 0, dt);
          // Idle followers turn to watch the leader.
          const look = lead.pos.clone().sub(h.pos);
          if (look.lengthSq() > 0.01) h.heading = angleLerp(h.heading, Math.atan2(look.x, look.y), reduceMotion ? 1 : dt * 4);
        }
      });
    }
    Object.values(heroes).forEach((h) => poseHero(h, t, dt));

    // Marker & ring on the current task.
    if (state.chapter >= 0 && state.chapter < CHAPTERS.length) {
      const [sx, sz] = chapter().spot;
      const markerY = { reach: 3.0, wipe: 2.3, pull: 1.6 }[chapter().gesture];
      const markerAt = { reach: [-5.0, -1.0], wipe: [4.9, -0.9], pull: [-2.75, -2.2] }[chapter().gesture];
      marker.position.set(markerAt[0], markerY + (reduceMotion ? 0 : Math.sin(t * 3) * 0.12), markerAt[1]);
      ring.position.set(sx, 0.05, sz);
      const pulse = reduceMotion ? 1 : 1 + Math.sin(t * 4) * 0.08;
      ring.scale.set(pulse, pulse, pulse);
    }

    // Ambient effects.
    world.lamp.heat.material.opacity = reduceMotion ? 0.8 : 0.65 + Math.sin(t * 6) * 0.2;
    if (world.tv.ledMat.emissiveIntensity > 0) world.tv.ledMat.emissiveIntensity = reduceMotion ? 2 : 1.4 + Math.sin(t * 5) * 0.8;
    if (state.solarOn) {
      world.route.routeDots.forEach((d) => {
        const p = (t * 0.18 + d.userData.offset) % 1;
        d.position.copy(world.route.routeCurve.getPoint(p));
      });
      world.battery.batteryFill.material.emissiveIntensity = reduceMotion ? 1.2 : 0.9 + Math.sin(t * 4) * 0.4;
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i], u = s.userData;
      u.life += dt; u.v.y -= dt * 2.4;
      s.position.addScaledVector(u.v, dt);
      s.material.opacity = 1 - u.life / u.max;
      if (u.life >= u.max) { scene.remove(s); s.material.dispose(); sparks.splice(i, 1); }
    }

    // HUD loss meter eases toward its new value.
    state.lossShown = reduceMotion ? state.loss : lerp(state.lossShown, state.loss, Math.min(1, dt * 2.5));
    ui.loss.style.setProperty("--loss", state.lossShown.toFixed(1) + "%");
    ui.lossValue.textContent = Math.round(state.lossShown) + "%";

    // Camera follows the active hero (all heroes in the finale).
    const focus = state.phase === "finale" ? new THREE.Vector3(0.5, 0, 1.4) : new THREE.Vector3(lead.pos.x, 0, lead.pos.y);
    const aspectZoom = clamp(1.5 / camera.aspect, 1, 1.6);
    const want = new THREE.Vector3(clamp(focus.x, -4.2, 4.6), 5.6 * aspectZoom, focus.z + 8.6 * aspectZoom);
    const wantLook = new THREE.Vector3(clamp(focus.x, -4.2, 4.6), 1.2, focus.z - 1.2);
    const k = reduceMotion ? 1 : Math.min(1, dt * 2.6);
    camPos.lerp(want, k); camLook.lerp(wantLook, k);
    camera.position.copy(camPos); camera.lookAt(camLook);

    renderer.render(scene, camera);
  }

  // Intro: heroes wave at the player before the game starts.
  Object.values(heroes).forEach((h, i) => { h.gesture = { type: "wave", t: -i * 0.4, dur: 2.2 }; });
  tick();
  if (/[?&]debug/.test(location.search)) window.__sg = { state, heroes, doAction };

  return {
    dispose() {
      cancelAnimationFrame(raf); resizeObserver.disconnect(); io.disconnect();
      stage.removeEventListener("keydown", onKeyDown); stage.removeEventListener("keyup", onKeyUp);
      canvas.removeEventListener("pointerdown", onPointerDown);
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { m.map?.dispose(); m.dispose(); });
      });
      renderer.dispose(); canvas.remove();
    }
  };
}

window.initEnergyStoryGame = (el = document.getElementById("energyStoryGame")) => {
  if (!el) return null;
  try { return createGame(el); }
  catch (error) {
    console.warn("Story game fallback:", error);
    el.classList.add("sg-fallback");
    return null;
  }
};
if (document.getElementById("energyStoryGame")) window.initEnergyStoryGame();
