import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js";

let activeWorld = null;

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

function createWorld(container, activeHero) {
  const width = Math.max(container.clientWidth, 320);
  const height = Math.max(container.clientHeight, 260);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xb8dff1);
  scene.fog = new THREE.Fog(0xb8dff1, 17, 35);
  // Тёмная тема сайта: небо темнее (сумерки), светлая — как было.
  const applyThemeSky = () => { const c = document.documentElement.getAttribute("data-theme") === "dark" ? 0x2f4c63 : 0xb8dff1; scene.background.setHex(c); scene.fog.color.setHex(c); };
  applyThemeSky(); window.addEventListener("edkg-themechange", applyThemeSky);

  const camera = new THREE.PerspectiveCamera(39, width / height, 0.1, 60);
  const target = new THREE.Vector3(0, 1.15, 0);
  let radius = 10.8, theta = 0, phi = 1.17;
  const placeCamera = () => {
    camera.position.set(
      target.x + radius * Math.sin(phi) * Math.sin(theta),
      target.y + radius * Math.cos(phi),
      target.z + radius * Math.sin(phi) * Math.cos(theta)
    );
    camera.lookAt(target);
  };
  placeCamera();

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.setSize(width, height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xe9f8ff, 0x597347, 1.7));
  const sunLight = new THREE.DirectionalLight(0xfff0cf, 2.3);
  sunLight.position.set(-4, 9, 6);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.left = -9; sunLight.shadow.camera.right = 9;
  sunLight.shadow.camera.top = 9; sunLight.shadow.camera.bottom = -6;
  scene.add(sunLight);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(35, 35), mat(0x8dbc72));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02;
  ground.receiveShadow = true; scene.add(ground);

  // Kyrgyz mountain silhouettes with layered foothills.
  const mountainPalette = [0x79a68e, 0x65947d, 0x8ab19a, 0x719f89];
  for (let i = 0; i < 5; i++) {
    const x = -8 + i * 3.8;
    const h = 3.3 + (i % 3) * 0.55;
    const mountain = new THREE.Mesh(new THREE.ConeGeometry(2.3, h, 5), mat(mountainPalette[i % mountainPalette.length]));
    mountain.position.set(x, h / 2 - 0.2, -5.3 - (i % 2) * 1.2);
    mountain.rotation.y = i * 0.33; mountain.receiveShadow = true; scene.add(mountain);
    if (i % 2 === 0) {
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.92, 1.2, 5), mat(0xe8f3ed));
      cap.position.set(x, h - 0.65, -5.25 - (i % 2) * 1.2);
      cap.rotation.y = i * 0.33; scene.add(cap);
    }
  }
  for (let i = 0; i < 3; i++) {
    const hill = sphere(scene, 1, mat([0x9dc97f, 0x85b873, 0xb0d288][i]), [-5 + i * 5, -0.15, -2.9], [3.7, 0.68, 2.2], 18);
    hill.castShadow = false;
  }

  // Clouds and sun.
  const sunMat = mat(0xffdf83, 0.35, 0, { emissive: 0xffc94d, emissiveIntensity: 0.65 });
  sphere(scene, 0.46, sunMat, [-3.9, 5.5, -5], [1, 1, 1], 20);
  for (const [x, y, z, scale] of [[-5, 4.7, -4, 1], [0.5, 5, -5, 0.82], [5.3, 4.3, -5, 0.9]]) {
    const cloud = new THREE.Group(); cloud.position.set(x, y, z);
    sphere(cloud, 0.37, mat(0xf6fcff), [-0.32, 0, 0], [1.4, 0.65, 0.8], 14);
    sphere(cloud, 0.46, mat(0xffffff), [0.05, 0.1, 0], [1.2, 0.82, 0.8], 14);
    sphere(cloud, 0.34, mat(0xf6fcff), [0.42, -0.02, 0], [1.25, 0.63, 0.8], 14);
    cloud.scale.setScalar(scale); scene.add(cloud);
  }

  // A small energy-efficient village home and its solar roof.
  const home = new THREE.Group(); home.position.set(3.15, 0, -1.2); scene.add(home);
  box(home, [2.25, 1.48, 1.72], mat(0xf1dfba), [0, 0.74, 0]);
  const roofColor = mat(0x286254);
  box(home, [1.36, 0.15, 1.92], roofColor, [-0.58, 1.61, 0], [0, 0, 0.43]);
  box(home, [1.36, 0.15, 1.92], roofColor, [0.58, 1.61, 0], [0, 0, -0.43]);
  // Front gable.
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-1.12, 0); gableShape.lineTo(0, 0.83); gableShape.lineTo(1.12, 0); gableShape.closePath();
  const gable = new THREE.Mesh(new THREE.ShapeGeometry(gableShape), mat(0xe8d4ac));
  gable.position.set(0, 1.22, 0.866); gable.castShadow = true; home.add(gable);
  const windowMat = mat(0x89d2e7, 0.28, 0.1, { emissive: 0x1b5366, emissiveIntensity: 0.15 });
  for (const x of [-0.68, 0.68]) {
    box(home, [0.43, 0.43, 0.07], mat(0xffffff), [x, 0.94, 0.9]);
    box(home, [0.34, 0.34, 0.035], windowMat, [x, 0.94, 0.947]);
    box(home, [0.035, 0.36, 0.04], mat(0xffffff), [x, 0.94, 0.97]);
    box(home, [0.36, 0.035, 0.04], mat(0xffffff), [x, 0.94, 0.97]);
  }
  box(home, [0.46, 0.77, 0.08], mat(0x986d4e), [0, 0.39, 0.91]);
  sphere(home, 0.035, gold, [0.15, 0.4, 0.97], [1, 1, 0.4], 8);

  const panelGroup = new THREE.Group();
  panelGroup.position.set(-0.58, 1.72, 0.08); panelGroup.rotation.z = 0.43; panelGroup.rotation.x = -0.1; home.add(panelGroup);
  box(panelGroup, [0.96, 0.055, 1.24], mat(0x155275, 0.3, 0.34), [0, 0, 0]);
  for (let i = 0; i < 4; i++) box(panelGroup, [0.012, 0.058, 1.21], mat(0x9be0f2, 0.35, 0.2), [-0.37 + i * 0.245, 0.035, 0]);
  for (let i = 0; i < 3; i++) box(panelGroup, [0.94, 0.06, 0.012], mat(0x9be0f2, 0.35, 0.2), [0, 0.036, -0.44 + i * 0.44]);

  // A battery sits beside the house; the glowing route is enclosed and symbolic.
  const battery = new THREE.Group(); battery.position.set(4.55, 0, 0.05); scene.add(battery);
  box(battery, [0.43, 0.72, 0.42], mat(0x5ba99a, 0.45), [0, 0.36, 0]);
  box(battery, [0.17, 0.28, 0.04], gold, [0, 0.38, 0.23]);
  const energyCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.55, 2.03, -0.9),
    new THREE.Vector3(2.65, 1.55, -0.25),
    new THREE.Vector3(3.3, 0.55, 0.15),
    new THREE.Vector3(4.5, 0.5, 0.12)
  ]);
  const cable = new THREE.Mesh(new THREE.TubeGeometry(energyCurve, 36, 0.035, 8, false), mat(0xffda6e, 0.28, 0.1, { emissive: 0xf8c44d, emissiveIntensity: 0.6 }));
  cable.castShadow = false; scene.add(cable);
  const energyDots = [0, 0.34, 0.68].map((p) => {
    const dot = sphere(scene, 0.09, mat(0xfff1a6, 0.22, 0, { emissive: 0xffc83e, emissiveIntensity: 1.35 }), [0, 0, 0], [1, 1, 1], 12);
    dot.userData.offset = p; return dot;
  });

  // Trees and a path make the location read as a small mountain village.
  function addTree(x, z, size) {
    const tree = new THREE.Group(); tree.position.set(x, 0, z); tree.scale.setScalar(size); scene.add(tree);
    cylinder(tree, 0.12, 0.18, 0.85, mat(0x76553d), [0, 0.42, 0], [0, 0, 0], 9);
    sphere(tree, 0.55, mat(0x6d9f65), [0, 1.08, 0], [0.9, 1.05, 0.9], 12);
    sphere(tree, 0.4, mat(0x8ab875), [-0.28, 1.35, 0.06], [0.88, 0.8, 0.82], 12);
  }
  addTree(-4.15, -0.75, 1.08); addTree(-4.75, -1.9, 0.77); addTree(5.05, -1.7, 0.86);
  const pathMat = mat(0xc8b98b);
  const path = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.025, 0.65), pathMat);
  path.position.set(0.3, 0.015, 2.65); path.rotation.y = -0.18; path.receiveShadow = true; scene.add(path);
  for (let i = 0; i < 7; i++) {
    const stone = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.12), mat(0xf3e3b8));
    stone.position.set(-2.6 + i * 0.82, 0.04, 2.65 + Math.sin(i * 0.3) * 0.18);
    stone.rotation.y = -0.18; scene.add(stone);
  }

  const actors = [
    makeHero("toki", "ТОКИ", -2.65, 0.2),
    makeHero("soli", "СОЛЛИ", -0.2, 2.3),
    makeHero("bip", "БИП", 2.2, 4.2)
  ];
  actors.forEach((actor) => {
    scene.add(actor.root);
    actor.root.traverse((obj) => { if (obj.isMesh) { obj.castShadow = true; obj.receiveShadow = true; } });
    if (actor.id === activeHero) {
      actor.root.scale.setScalar(1.06);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.035, 8, 28), mat(0xffe88b, 0.3, 0.05, { emissive: 0xb8791e, emissiveIntensity: 0.4 }));
      ring.rotation.x = Math.PI / 2; ring.position.set(actor.x, 0.04, 0.7); scene.add(ring);
    }
  });

  let dragging = false, moved = false, lastX = 0, lastY = 0;
  const pointerStart = { x: 0, y: 0 };
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const canvas = renderer.domElement;
  const onPointerDown = (event) => {
    dragging = true; moved = false; lastX = pointerStart.x = event.clientX; lastY = pointerStart.y = event.clientY;
    canvas.setPointerCapture?.(event.pointerId);
  };
  const onPointerMove = (event) => {
    if (!dragging) return;
    const dx = event.clientX - lastX, dy = event.clientY - lastY;
    if (Math.abs(event.clientX - pointerStart.x) + Math.abs(event.clientY - pointerStart.y) > 5) moved = true;
    theta -= dx * 0.006;
    phi = THREE.MathUtils.clamp(phi + dy * 0.0045, 0.58, 1.48);
    lastX = event.clientX; lastY = event.clientY;
    placeCamera();
  };
  const onPointerUp = (event) => {
    dragging = false;
    if (moved) return;
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(actors.map((actor) => actor.root), true)[0];
    if (!hit) return;
    let object = hit.object;
    while (object && !object.userData.heroId) object = object.parent;
    const heroId = object?.userData.heroId;
    const button = heroId && document.querySelector('[data-world-hero="' + heroId + '"]');
    button?.click();
  };
  const onPointerCancel = () => { dragging = false; };
  const onWheel = (event) => { event.preventDefault(); radius = THREE.MathUtils.clamp(radius + event.deltaY * 0.006, 7.3, 14.2); placeCamera(); };
  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", onPointerCancel);
  canvas.addEventListener("wheel", onWheel, { passive: false });

  const resizeObserver = new ResizeObserver(() => {
    const w = Math.max(container.clientWidth, 320), h = Math.max(container.clientHeight, 260);
    camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h, false);
  });
  resizeObserver.observe(container);

  const clock = new THREE.Clock();
  let frame = 0, cheerUntil = 0;
  const animate = () => {
    frame = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    actors.forEach((actor) => {
      const cheer = performance.now() < cheerUntil;
      const cycle = (t + actor.phase) % 7.4;
      const walking = !cheer && cycle > 2.15 && cycle < 4.9;
      const walk = walking ? Math.sin(t * 7.4 + actor.phase) : 0;
      const sway = Math.sin(t * 1.7 + actor.phase);
      actor.root.position.x = actor.x + (walking ? Math.sin(t * 1.4 + actor.phase) * 0.1 : Math.sin(t * 1.35 + actor.phase) * 0.025);
      actor.root.position.y = cheer ? 0.09 + Math.abs(Math.sin(t * (actor.robot ? 10 : 8) + actor.phase)) * (actor.robot ? 0.28 : 0.23) : (walking ? Math.abs(walk) * 0.065 : Math.sin(t * 1.8 + actor.phase) * 0.025);
      actor.root.rotation.y = Math.sin(t * 0.8 + actor.phase) * (walking ? 0.12 : 0.035);
      actor.root.rotation.z = cheer ? Math.sin(t * 8 + actor.phase) * 0.045 : (walking ? Math.sin(t * 7.4 + actor.phase) * 0.025 : 0);
      actor.head.rotation.y = Math.sin(t * 1.7 + actor.phase) * 0.1;
      actor.head.rotation.z = cheer ? Math.sin(t * 5 + actor.phase) * 0.09 : sway * 0.035;
      actor.legs[0].rotation.z = cheer ? -0.22 : walk * (actor.robot ? 0.48 : 0.43);
      actor.legs[1].rotation.z = cheer ? 0.22 : -walk * (actor.robot ? 0.48 : 0.43);
      actor.arms[0].rotation.z = cheer ? (actor.id === "soli" ? 1.55 : 1.9) : -0.12 - walk * 0.32 + sway * 0.025;
      actor.arms[1].rotation.z = cheer ? (actor.id === "soli" ? -2.05 : -1.9) : 0.12 + walk * 0.32 - sway * 0.025;
      if (actor.energyCore) actor.energyCore.material.emissiveIntensity = cheer ? 1.4 : 0.28 + (Math.sin(t * 3.4 + actor.phase) + 1) * 0.2;    });
    energyDots.forEach((dot) => {
      const p = (t * 0.09 + dot.userData.offset) % 1;
      dot.position.copy(energyCurve.getPoint(p));
      const pulse = 0.82 + Math.sin(t * 7 + p * 10) * 0.18;
      dot.scale.setScalar(pulse);
    });
    renderer.render(scene, camera);
  };
  animate();

  return {
    celebrate() { cheerUntil = performance.now() + 2500; },
    dispose() {
      cancelAnimationFrame(frame); resizeObserver.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerCancel);
      canvas.removeEventListener("wheel", onWheel);
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); });
      });
      renderer.dispose(); canvas.remove();
    }
  };
}

window.initEnergyThreeScene = (activeHero = "") => {
  const container = document.getElementById("worldThreeCanvas");
  if (!container) return;
  if (activeWorld) { activeWorld.dispose(); activeWorld = null; }
  try { activeWorld = createWorld(container, activeHero); }
  catch (error) { console.warn("3D scene fallback:", error); }
};
window.energyHeroMood = () => activeWorld?.celebrate();
window.disposeEnergyThreeScene = () => { if (activeWorld) { activeWorld.dispose(); activeWorld = null; } };
if (window.pendingEnergyHero !== undefined) window.initEnergyThreeScene(window.pendingEnergyHero);