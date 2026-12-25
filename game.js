import { dressCamp } from "./camp.js";
import { finish, grass, rainFly } from "./surfaces.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { makeHiker } from "./people.js";
import {
  environment,
  trees,
  horizon,
  torch,
  contact,
  halo,
  hearth,
} from "./landscape.js";
import * as T from "three";
const $ = (id) => document.getElementById(id),
  canvas = $("world"),
  cam = new T.PerspectiveCamera(67, 1, 0.05, 220),
  scene = new T.Scene();
const renderer = new T.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.45));
function resize() {
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight, false);
}
window.addEventListener("resize", resize);
resize();
scene.background = new T.Color(0x859fa8);
scene.fog = new T.FogExp2(0x859fa8, 0.013);
const sky = new T.HemisphereLight(0xc8e3fc, 0x77858c, 1.55),
  sun = new T.DirectionalLight(0xc7dbef, 1.4);
sun.position.set(7, 12, 9);
scene.add(sun, sky, cam);
const light = new T.SpotLight(0xffefd1, 34, 23, 0.42, 0.65, 1.3);
cam.add(light, light.target);
light.target.position.z = -1;
light.visible = false;
let seed = 43;
function rand() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
const materials = new Map(),
  cube = new T.BoxGeometry(),
  stone = new T.DodecahedronGeometry(1, 1),
  cone = grass(),
  pole = new T.CylinderGeometry(1, 1, 1, 18);
function mesh(geo, c, x, y, z, w = 1, h = 1, d = 1, parent = scene) {
  if (!materials.has(c))
    materials.set(
      c,
      typeof c === "string"
        ? new T.MeshBasicMaterial({ color: c })
        : new T.MeshStandardMaterial({ color: c, flatShading: true }),
    );
  let m = new T.Mesh(geo, materials.get(c));
  if (geo === stone) {
    m.material.flatShading = false;
    finish(m.material, "stone", 0.026);
  }
  if (
    [
      0x855336, 0x754831, 0x795740, 0x654c3d, 0x503f34, 0x503c30, 0xbd9257,
      0x493223,
    ].includes(c)
  )
    finish(m.material, "wood", 0.012);
  if ([0xb57139, 0x392c26].includes(c)) finish(m.material, "cloth", 0.016);
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  parent.add(m);
  return m;
}
const box = (...a) => mesh(cube, ...a),
  rock = (...a) => mesh(stone, ...a);
function glow(x, y, z, power, range) {
  let l = new T.PointLight(0xff953b, power, range, 1.65);
  l.position.set(x, y, z);
  scene.add(l);
  return l;
}
const ground = box(0x38483f, 0, -0.51, 21, 90, 1, 42);
const panorama = environment(scene, ground);
let terrainSeed = 150;
function jitter() {
  terrainSeed = (1664525 * terrainSeed + 1013904223) >>> 0;
  return terrainSeed / 4294967296;
}

const batches = new Map(),
  dummy = new T.Object3D();
function batch(g, c, x, y, z, w, h, d, a = 0) {
  let id = g.uuid + c;
  if (!batches.has(id)) batches.set(id, { g, c, list: [] });
  dummy.position.set(x, y, z);
  dummy.scale.set(w, h, d);
  dummy.rotation.y = a;
  dummy.updateMatrix();
  batches.get(id).list.push(dummy.matrix.clone());
}
const grove = [];
function pine(x, y, z, h) {
  grove.push([x, y, z, h]);
  for (let j = 0; j < 4; j++) rand();
}
for (let i = 0; i < 650; i++) {
  let x = rand() * 94 - 47,
    z = rand() * 48 - 10;
  if (Math.abs(x) < 13 && z < 17) continue;
  if (z < 0 && Math.abs(x) < 16 - z * 1.7) continue;
  let h = z < 0 ? 2 + rand() * 3 : 0;
  if (h) batch(stone, 0x324442, x, -1, z, 5, h, 4);
  pine(x, h * 0.48, z, 4 + rand() * 13);
}
trees(scene, grove);
for (let i = 0; i < 450; i++) {
  let x = rand() * 40 - 20,
    z = rand() * 0.9 - 0.55,
    r = 0.05 + rand() ** 3 * 0.57;
  if (Math.abs(x - 2) > 1.6)
    batch(stone, 0x455152, x, -0.09, z, r, r * 0.74, r * 0.85, rand() * 6);
}
for (let i = 0; i < 3500; i++) {
  let x = rand() * 32 - 16,
    z = rand() * 20;
  if (Math.abs(x) < 8 && z < 13 && rand() < 0.85) continue;
  if (Math.abs(x - 2) < 1.4 && z < 1.45) continue;
  batch(cone, 0x566233, x, 0, z, 0.14, 0.08 + rand() * 0.26, 0.14, rand() * 6);
}
for (let i = 0; i < 800; i++) {
  let u = jitter() * 36 - 18,
    v = jitter() * 18;
  if (Math.abs(u) < 9 && v < 12) continue;
  const h = 0.06 + jitter() * 0.21;
  batch(stone, i % 2 ? 0x344434 : 0x415540, u, 0, v, h * 1.25, h, h * 0.92);
}
for (let { g, c, list } of batches.values()) {
  let inst = new T.InstancedMesh(
    g,
    new T.MeshStandardMaterial({ color: c, flatShading: true }),
    list.length,
  );
  if (g === stone) {
    inst.material.flatShading = false;
    finish(inst.material, "stone", 0.03);
  }
  if (g === cone) inst.material.side = T.DoubleSide;
  list.forEach((m, i) => inst.setMatrixAt(i, m));
  scene.add(inst);
}
const water = new T.ShaderMaterial({
  uniforms: {
    ridge: { value: horizon },
    clock: { value: 0 },
    dusk: { value: 1 },
    fogCol: { value: scene.fog.color },
  },
  vertexShader: `
varying vec3 wp;
void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
  fragmentShader: `
varying vec3 wp;uniform sampler2D ridge; uniform float clock,dusk;uniform vec3 fogCol;
float hash(vec2 p){return fract(sin(dot(p,vec2(27.3,58.1)))*4375.3);}
void main(){
 vec2 p=wp.xz;float t=clock;
 vec2 q=mat2(.8,.6,-.6,.8)*p*2.1;float cell=hash(floor(q));float phase=fract(cell*23.+t*(1.02+cell*.47));
 float l=length(fract(q)-.32-vec2(cell,hash(floor(q)+31.))*.36);float ring=(1.-smoothstep(.005,.035,abs(l-phase*.32)))*(1.-phase);
 float w=sin(p.y*18.+sin(p.x*3.+t)+t*2.)*.45+sin(p.y*31.-p.x*2.+t*2.8)*.24+sin(p.x*6.+t+p.y*7.)*.31;
 vec3 v=normalize(cameraPosition-wp);
 float fr=pow(1.-max(v.y,0.),3.);
 vec3 col=mix(vec3(.006,.038,.045)*dusk,fogCol*.72,fr*(.81+.19*w));
 col+=dusk*(ring*.055+pow(max(0.,w),5.)*.09);
 col+=vec3(1.,.42,.12)*exp(-abs(p.x-2.+.42*w)*4.+p.y*.33)*.16*(w+1.);
 float a=atan(v.x,v.z);
 vec3 reflected=texture2D(ridge,vec2(.5-a/3.14159+w*.005,.132+v.y*.96+w*.03)).rgb;
 col=mix(col,reflected*dusk*.71,fr*.88);
 col+=vec3(.32,.45,.56)*dusk*pow(max(w,0.),8.)*.13;
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
}`,
});
const lake = new T.Mesh(new T.PlaneGeometry(210, 114), water);
lake.rotation.x = -Math.PI / 2;
lake.position.set(0, -0.12, -57);
scene.add(lake);
// Dock, mooring posts and storm lanterns
for (let i = 0; i < 20; i++)
  box(i % 2 ? 0x795740 : 0x654c3d, 2, 0.07, 1 - i * 0.36, 2.2, 0.15, 0.34);
function lantern(x, y, z) {
  let table = x === -1,
    b = table ? 0.92 : 1;
  if (!table) mesh(pole, 0x493223, x, 0.5, z, 0.057, 1, 0.057);
  torch(scene, x, b, z);
  glow(x, b + 0.24, z, table ? 2.6 : 4, 5);
}
for (let i = 0; i < 4; i++)
  for (let x of [1, 3])
    mesh(pole, 0x503c30, x, 0.05, 1 - 2 * i, 0.085, 0.93, 0.085);
lantern(1, 0.54, -5);
lantern(3, 0.54, 1);
// Canvas tent
function tent(x, z, c) {
  for (let s of [-1, 1]) {
    rainFly(scene, x, z, c, s);
    box(0x4c3726, x + s * 1.76, 0.07, z, 0.09, 0.14, 3.7);
  }
  let face = new T.Shape();
  face.moveTo(-1.78, 0);
  face.lineTo(1.78, 0);
  face.lineTo(0, 2.29);
  face.closePath();
  for (let i of [-1, 1]) {
    let m = mesh(new T.ShapeGeometry(face), 0xb57139, x, 0, z + i * 1.79);
    m.material.side = T.DoubleSide;
  }
  box(0x503522, x, 2.29, z, 0.09, 0.09, 3.96);
  lantern(x + 0.76, 0.49, z + 2.05);
}
tent(-4.9, 4.7, 0xc1833e);
tent(-8.8, 6.2, 0x596c5b);
// Car
function rounded(c, x, y, z, w, h, d, r) {
  let m = mesh(new RoundedBoxGeometry(w, h, d, 4, r), c, x, y, z);
  m.material.flatShading = false;
  m.material.roughness = 0.29;
  m.material.metalness = 0.28;
  return m;
}
for (let s of [-1, 1]) {
  for (let j of [-1, 1]) {
    rounded(
      0x283335,
      7 + s * 1.09,
      0.96,
      9.24 + j * 0.77,
      0.073,
      0.07,
      0.27,
      0.028,
    );
    for (let k = 0; k < 7; k++) {
      let a = (k * Math.PI) / 3.5;
      box(
        0x394348,
        7 + s * 1.22,
        0.46 + 0.147 * Math.cos(a),
        9 + j * 1.45 + 0.147 * Math.sin(a),
        0.03,
        0.092,
        0.044,
      ).rotation.x = a;
    }
  }
  rounded(0x242b29, 7 + s * 1.09, 0.41, 9, 0.12, 0.12, 1.93, 0.04);
}

rounded(0x526d6b, 7, 0.82, 9, 2.2, 0.91, 4.5, 0.21);
rounded(0x243a43, 7, 1.57, 9.33, 2.04, 0.78, 3.42, 0.19);
rounded(0x687f7b, 7, 2.01, 9.33, 2.19, 0.15, 3.56, 0.07);
for (let s of [-1, 1]) {
  for (let a of [-1, 1])
    mesh(
      pole,
      0x182123,
      7 + s * 1.04,
      0.46,
      9 + a * 1.45,
      0.47,
      0.28,
      0.47,
    ).rotation.z = 1.57;
  box(0x536966, 7 + s * 1.03, 1.57, 9.2, 0.06, 0.86, 0.15);
  box("#fa5328", 7 + s * 0.8, 0.99, 11.26, 0.36, 0.25, 0.05);
  box("#ffe3ad", 7 + s * 0.75, 1, 6.73, 0.52, 0.23, 0.05);
}
rounded(0x263139, 7, 2.21, 9.5, 1.61, 0.33, 2.47, 0.16);
box(0x362820, 6.87, 1.53, 7.12, 0.7, 0.48, 0.38);
box("#eca958", 6.87, 1.65, 6.91, 0.53, 0.08, 0.04);
box(0x191f22, 7.11, 2, 7.1, 0.015, 0.71, 0.015);
for (let s of [-1, 1]) {
  for (let a of [-1, 1]) {
    rounded(
      0x354348,
      7 + s * 1.014,
      1.58,
      9.32 + a * 1.49,
      0.09,
      0.8,
      0.18,
      0.04,
    );
    rounded(
      0x283436,
      7 + s * 1.088,
      1.188,
      9.2 + a * 0.74,
      0.042,
      0.049,
      1.5,
      0.018,
    );
    let tire = new T.Mesh(
      new T.TorusGeometry(0.378, 0.091, 12, 42),
      new T.MeshStandardMaterial({ color: 0x171819 }),
    );
    tire.position.set(7 + s * 1.118, 0.46, 9 + a * 1.45);
    tire.rotation.y = Math.PI / 2;
    scene.add(tire);
    mesh(
      pole,
      0x353938,
      7 + s * 1.24,
      0.46,
      9 + a * 1.45,
      0.065,
      0.028,
      0.065,
    ).rotation.z = Math.PI / 2;
  }
  rounded(0x1f2829, 7 + s * 1.093, 0.76, 9.1, 0.02, 0.74, 0.015, 0.005);
  rounded(0x222729, 7 + s * 0.992, 1.954, 9.33, 0.09, 0.085, 3.28, 0.035);
  rounded(0x2b3333, 7 + s * 0.75, 2.079, 9.39, 0.067, 0.08, 3.26, 0.026);
  rounded(0x323b3c, 7, 0.48, 9 + s * 2.19, 2.12, 0.24, 0.27, 0.085);
}
rounded(0x526d6b, 7, 1.23, 9, 2.18, 0.125, 4.23, 0.055);
const glass = materials.get(0x243a43);
glass.map = horizon;
glass.color.setHex(0x789199);
glass.roughness = 0.18;
// Table
for (let i = 0; i < 9; i++)
  box(
    i % 2 ? 0x855336 : 0x754831,
    -1,
    0.85,
    5.924 + i * 0.144,
    2.65,
    0.12,
    0.14,
  );
for (let x of [-2.1, 0.1])
  for (let z of [6, 7]) box(0x362d25, x, 0.4, z, 0.1, 0.85, 0.1);
for (let i = 0; i < 4; i++) {
  let profile = [
    [0, 0.008],
    [0.066, 0.008],
    [0.082, 0.021],
    [0.118, 0.055],
    [0.136, 0.102],
    [0.132, 0.108],
    [0.125, 0.102],
    [0.107, 0.055],
    [0.069, 0.022],
    [0, 0.018],
  ];
  let bowl = new T.Mesh(
    new T.LatheGeometry(
      profile.map((a) => new T.Vector2(...a)),
      40,
    ),
    new T.MeshStandardMaterial({
      color: 0xccbca4,
      roughness: 0.28,
      side: T.DoubleSide,
    }),
  );
  bowl.position.set(-1.7 + (i % 2) * 1.4, 0.91, 6.14 + Math.floor(i / 2) * 0.7);
  scene.add(bowl);
  const rim = new T.Mesh(
    new T.TorusGeometry(0.134, 0.003, 6, 36),
    new T.MeshStandardMaterial({ color: 0x334957 }),
  );
  rim.position.copy(bowl.position);
  rim.position.y += 0.105;
  rim.rotation.x = 1.57;
  scene.add(rim);
}
lantern(-1, 0.54, 6.5);
for (let i = 0; i < 9; i++)
  rock(
    0x55534d,
    2.4 + Math.sin(i * 0.7) * 0.8,
    0.11,
    6 + Math.cos(i * 0.7) * 0.8,
    0.29,
    0.24,
    0.32,
  );
dressCamp(scene);
const flicker = hearth(scene);
flicker(0);
const fire = glow(2.4, 1, 6, 11, 8);
const family = [
  makeHiker(scene, -2.48, 5.59, 0),
  makeHiker(scene, 4.2, 2, 2),
  makeHiker(scene, -1, 1.25, 1),
];
for (const [u, v] of [
  [-4.9, 4.7],
  [-8.8, 6.2],
]) {
  const door = new T.Shape();
  door.moveTo(-0.95, 0);
  door.lineTo(0.95, 0);
  door.lineTo(0, 1.84);
  door.closePath();
  mesh(new T.ShapeGeometry(door), 0x392c26, u, 0, v + 1.81);
  box(0xd8bb86, u, 0.9, v + 1.83, 0.014, 1.8, 0.02);
  for (let s of [-1, 1]) {
    box(0xdfb578, u + s * 0.92, 1.14, v + 1.85, 0.046, 2.99, 0.046).rotation.z =
      s * 0.67;
    box(0x503f34, u + s * 0.68, 0.18, v + 2.38, 0.53, 0.36, 0.51);
    box(0xbd9257, u + s * 0.68, 0.37, v + 2.38, 0.57, 0.05, 0.55);
  }
}
// A weathered ferry ticket tucked under the chest strap.
box(0xdac69c, -4.22, 0.401, 7.08, 0.32, 0.009, 0.16).rotation.y = 0.18;
box(0x8d3831, -4.14, 0.408, 7.06, 0.052, 0.01, 0.063);
box(0x463d33, -4.32, 0.412, 7.08, 0.036, 0.02, 0.55);
for (let s of [-1, 1]) {
  for (let j of [-1, 1])
    mesh(
      pole,
      0x859594,
      7 + s * 1.19,
      0.46,
      9 + j * 1.45,
      0.23,
      0.04,
      0.23,
    ).rotation.z = 1.57;
  box(0x17252b, 7 + s * 1.19, 1.55, 8, 0.27, 0.19, 0.3);
  box(0x171d1e, 7 + s * 0.72, 2.13, 9, 0.11, 0.16, 3.3);
}
for (let j = 0; j < 4; j++)
  box(0x192127, 7, 0.67 + j * 0.095, 6.73, 0.84, 0.04, 0.06);
for (let j = 0; j < 7; j++) {
  const u = -2.34 + j * 1.15,
    v = 5.4 + 0.08 * (j - 3) ** 2;
  box(
    0x332d25,
    u,
    2.84 + 0.08 * (j - 3) ** 2,
    5.4,
    1.22,
    0.025,
    0.025,
  ).rotation.z = (j - 3) * 0.136;
  mesh(pole, 0x433121, u, v - 2.64, 5.4, 0.014, 0.16, 0.014);
  halo(scene, u, v - 2.78, 5.4, 0.94, 0.65);
  mesh(
    new T.SphereGeometry(1, 12, 8),
    "#fff1bb",
    u,
    v - 2.78,
    5.4,
    0.07,
    0.095,
    0.07,
  );
}
for (let u of [-2.915, 5.135])
  mesh(pole, 0x463b2b, u, 1.93, 5.4, 0.032, 3.86, 0.039);
for (let i = 0; i < 4; i++)
  for (let s of [0, 1])
    box(
      0x654331,
      -1.39 + (i % 2) * 1.4 + s * 0.042,
      0.932,
      6.14 + Math.floor(i / 2) * 0.7,
      0.014,
      0.018,
      0.4,
    );
const shadowMat = new T.MeshBasicMaterial({
  transparent: true,
  map: contact,
  opacity: 0.83,
  color: 0x06131a,
  depthWrite: false,
});
for (const [u, v, w, d] of [
  [-1, 6.5, 1.96, 1.1],
  [7, 9, 1.72, 2.94],
  [-0.15, 7.59, 0.41, 0.4],
  [-1.72, 7.63, 0.41, 0.4],
  [3.62, 6.78, 0.41, 0.4],
  [-4.9, 4.7, 2.52, 2.45],
  [-8.8, 6.2, 2.44, 2.55],
  [2.4, 6, 1.2, 1.2],
  ...family.map((p) => [p.position.x, p.position.z, 0.48, 0.32]),
]) {
  let m = new T.Mesh(new T.PlaneGeometry(2.4, 2.4), shadowMat);
  m.rotation.x = -Math.PI / 2;
  m.position.set(u, 0.003, v);
  m.scale.set(w, d, 1);
  scene.add(m);
  const p = family.find((p) => p.position.x === u && p.position.z === v);
  if (p) (p.add(m), m.position.set(0, 0.004, 0));
}
const drops = new Float32Array(1800 * 6);
for (let i = 0; i < drops.length; i += 6) {
  drops[i] = rand() * 38 - 19;
  drops[i + 1] = rand() * 19;
  drops[i + 2] = rand() * 38 - 19;
}
const rainGeo = new T.BufferGeometry();
rainGeo.setAttribute("position", new T.BufferAttribute(drops, 3));
let rain = new T.LineSegments(
  rainGeo,
  new T.LineBasicMaterial({
    color: 0xc5d9dc,
    transparent: true,
    opacity: 0.26,
  }),
);
rain.frustumCulled = false;
scene.add(rain);
let photo = "",
  notes = [],
  camera = false;
function inView(u, y, v) {
  const t = new T.Vector3(u, y, v).project(cam);
  return Math.abs(t.x) < 0.88 && Math.abs(t.y) < 0.87 && t.z < 1;
}
function phone() {
  if (mode !== "play" || flying()) return;
  if (!camera && step === 6 && distance() <= reach()) aim();
  camera = !camera;
  $("finder").hidden = !camera;
  $("phone").textContent = camera ? "收起" : "手机";
}
function shoot() {
  if (mode === "home" || mode === "dialog")
    family.forEach((p) => p.userData.idle(clock));
  renderer.render(scene, cam);
  const thumb = document.createElement("canvas");
  thumb.width = 520;
  thumb.height = Math.round(520 / cam.aspect);
  thumb.getContext("2d").drawImage(canvas, 0, 0, thumb.width, thumb.height);

  photo = thumb.toDataURL("image/jpeg", 0.8);
  phone();
  if (step === 6) {
    if (distance() > reach() || !inView(-4.9, 0.32, 7.1)) {
      dialog("取景提示", "靠近橙色帐篷，点菱形对准木箱，再按拍照。", [
        ["继续", () => play()],
      ]);
      return;
    }
    notes[2] = "18:14　木箱 · 旧水位刻度和一张渡口收据";
    dialog(
      "手机　·　放大查看",
      "箱盖上夹着一张发脆的船票。背面印着一行小字：“旧渡口，末班船十八点一刻。”\n雨还在落，你却听不见雨声了。",
      [
        [
          "去车头",
          () => {
            pitch = -0.13;
            play(2);
          },
        ],
      ],
    );
    $("album").src = photo;
    $("album").hidden = false;
    return;
  }
  journal();
}
function journal() {
  dialog("手机　/　调查记录", notes.join("\n") || "还没有记录。", [
    ["返回", () => play()],
  ]);
  if (photo) {
    $("album").src = photo;
    $("album").hidden = false;
  }
}
$("phone").onclick = phone;
$("journal").onclick = journal;

const titles = ["湖畔人家", "雨落无声", "第五个人", "湖下之城", "潜龙在渊"];
const chapter = [0, 0, 1, 2, 3, 4, 1, 2, 2, 3, 3];
const flying = () => [4, 9, 10].includes(step);
let answer = false,
  turnFrom = 0;
const twin = makeHiker(scene, 4.2, 2, 2);
twin.visible = false;
const ruins = new T.Group();
scene.add(ruins);
for (let row = 0; row < 4; row++)
  for (let side of [-1, 1]) {
    let u = side * (3.9 + (row % 2) * 1.3),
      v = -9 - row * 5;
    box(0x315758, u, -1.6, v, 4.2, 3, 3, ruins);
    for (let s of [-1, 1]) {
      box(0x193a40, u, 0.33, v + s * 0.95, 5, 0.16, 2.39, ruins).rotation.x =
        s * 0.45;
      for (let a of [-1, 1])
        box(
          0x507674,
          u + a * 2.25,
          0.02,
          v + s * 1.85,
          0.79,
          0.15,
          0.23,
          ruins,
        ).rotation.z = a * 0.32;
    }
    box(0x658c82, u, 0.94, v, 4.8, 0.16, 0.18, ruins);
  }
for (let j = 0; j < 12; j++)
  box(0x486760, 0, -0.4, -7 - j * 1.7, 2, 0.08, 1.46, ruins);
for (let s of [-1, 1]) box(0x63433b, s * 1.35, 0.6, -15, 0.34, 4, 0.34, ruins);
box(0x81584b, 0, 2.32, -15, 4.55, 0.44, 0.33, ruins);
box(0x0c3238, 0, -2.9, -20, 110, 0.4, 76, ruins);
ruins.visible = false;
const saveKey = "rainlake.v2";
function save() {
  try {
    localStorage.setItem(
      saveKey,
      JSON.stringify({
        step,
        x,
        z,
        pitch,
        yaw,
        notes,
        code,
        channel,
        heard,
        answer,
        turnFrom,
        photo,
        lit: light.visible,
      }),
    );
    $("resume").hidden = false;
  } catch {
    $("resume").hidden = true;
  }
}
function resume() {
  try {
    let data = JSON.parse(localStorage.getItem(saveKey));
    if (
      !data ||
      !tasks[data.step] ||
      ![data.x, data.z, data.yaw, data.pitch].every(Number.isFinite) ||
      !Array.isArray(data.notes)
    )
      throw Error();
    ({
      step,
      x,
      z,
      pitch,
      yaw,
      notes,
      code,
      channel,
      heard,
      answer,
      turnFrom,
      photo,
    } = data);
    audio();
    light.visible = data.lit;
    $("lamp").textContent = data.lit ? "关闭手电" : "手电";
    family[1].position.set(...(step < 2 ? [4.2, 0, 2] : [-3, 0, 6.8]));
    family[2].position.set(...(step === 5 ? [-2, 0, 8] : [-1, 0, 1.25]));
    play();
  } catch {
    $("resume").hidden = true;
    start();
  }
}
try {
  $("resume").hidden = !localStorage.getItem(saveKey);
} catch {}
$("resume").onclick = resume;
const tasks = [
  ["17:40", "去餐桌摆碗筷", -1, 6.5, "摆好晚餐"],
  ["18:05", "去湖边找小满", 4.2, 2, "蹲下来听"],
  ["18:27", "调试车头的收音机", 7, 6.45, "旋转调频旋钮"],
  ["18:48", "找女儿借无人机", -1, 1.25, "查看航拍记录"],
  ["19:03", "飞向湖心的异常水纹", -3, -19, "放大湖底影像"],
  ["19:07", "回到栈桥尽头", 2, -5.55, "听水下的声音"],
  ["18:14", "拍下橙帐门前的木箱", -4.9, 7.1, "打开手机取景"],
  ["18:31", "回头，找到喊声的方向", 4.2, 2, "辨听呼唤"],
  ["18:36", "去餐桌旁核对家人的暗号", -3, 6.8, "核对暗号"],
  ["18:51", "航拍调查 · 扫描东侧回波", 5, -10, "扫描屋脊"],
  ["18:56", "沿石道寻找西侧回波", -5, -16, "辨认碑文"],
];
let step = 0,
  mode = "home",
  x = 0,
  z = 11,
  yaw = 0,
  pitch = -0.13,
  clock = 0,
  channel = 0,
  muted = false,
  ctx,
  gain,
  code = 0,
  heard = false;
const keys = new Set(),
  clip = $("clip"),
  hud = $("hud"),
  modal = $("modal"),
  touch = matchMedia("(pointer:coarse)").matches;
let sx = 0,
  sy = 0,
  drag = null,
  joy = null;
function audio() {
  if (!window.AudioContext) return;
  if (ctx) {
    ctx.resume();
    return;
  }
  ctx = new AudioContext();
  gain = ctx.createGain();
  gain.connect(ctx.destination);
  let n = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate),
    d = n.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() - 0.5) * 0.135;
  const src = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter();
  filter.frequency.value = 1200;
  src.buffer = n;
  src.loop = true;
  src.connect(filter).connect(gain);
  src.start();
}
function knock(count) {
  if (!ctx) return;
  for (let i = 0; i < count; i++) {
    const o = ctx.createOscillator(),
      v = ctx.createGain(),
      t = ctx.currentTime + 0.16 + i * 0.34;
    o.frequency.setValueAtTime(230, t);
    o.frequency.exponentialRampToValueAtTime(78, t + 0.11);
    v.gain.setValueAtTime(0.32, t);
    v.gain.exponentialRampToValueAtTime(0.0001, t + 0.29);
    o.connect(v).connect(gain);
    o.start(t);
    o.stop(t + 0.3);
  }
}
function resetControls() {
  keys.clear();
  drag = joy = null;
  sx = sy = 0;
  $("nub").style.transform = "";
}
function change(m) {
  if (m === "home") {
    sky.intensity = 1.55;
    sun.intensity = 1.15;
    scene.fog.color.setHex(0x859fa8);
    scene.background.copy(scene.fog.color);
    water.uniforms.dusk.value = 1;
    panorama.color.setScalar(1);
    family[1].position.set(4.2, 0, 2);
    family[2].position.set(-1, 0, 1.25);
    lake.visible = true;
    ruins.visible = wave.visible = twin.visible = light.visible = false;
    cam.position.set(0, 1.61, 11);
    cam.rotation.set(-0.13, 0, 0);
    if (mode === "home" || mode === "dialog")
      family.forEach((p) => p.userData.idle(clock));
    renderer.render(scene, cam);
  }
  if (camera) phone();
  $("album").hidden = true;
  mode = m;
  resetControls();
  hud.hidden = m !== "play";
  modal.hidden = m !== "dialog";
  $("film").hidden = m !== "film";
  $("home").hidden = m !== "home";
  $("fx").hidden = !flying() || m !== "play";
  if (gain) gain.gain.value = muted || m === "home" || m === "film" ? 0 : 1;
}
function dialog(title, body, arr) {
  change("dialog");
  $("speaker").textContent = title;
  $("story").textContent = body;
  $("opts").replaceChildren();
  for (const [label, fn] of arr) {
    let b = document.createElement("button");
    b.textContent = label;
    b.onclick = fn;
    $("opts").append(b);
  }
}
function play(i = step) {
  step = i;
  change("play");
  save();
  twin.visible = step === 7 || step === 8;
  ruins.visible = flying() && step !== 9;
  lake.visible = !ruins.visible;
  if (gain && !muted && step === 2) gain.gain.value = 0.035;
  const [time, goal] = tasks[i];
  $("goal").textContent = goal;
  $("time").textContent =
    (flying() ? "◉  UAV   12 m" : "雨 湖　 /　") +
    "  " +
    time +
    "　·　" +
    titles[chapter[i]];
  $("phone").hidden = $("lamp").hidden = flying();
  $("hint").textContent =
    (touch
      ? "左侧移动 · 右侧拖动观察"
      : "WASD 移动 · 按住拖动环视 · E 互动 · F 手电") + " · 点菱形定位";
  $("turn").hidden = step !== 7;
  if (flying())
    $("hint").textContent = touch
      ? "左侧摇杆移动无人机"
      : "WASD 或方向键飞行 · E 观察";
  update(0);
}
function start() {
  family[1].position.set(4.2, 0, 2);
  family[2].position.set(-1, 0, 1.25);
  lake.visible = true;
  ruins.visible = twin.visible = false;
  cam.position.set(0, 1.61, 11);
  cam.rotation.set(-0.13, 0, 0);
  wave.visible = false;
  sky.intensity = 1.55;
  sun.intensity = 1.15;
  scene.fog.color.setHex(0x859fa8);
  scene.background.copy(scene.fog.color);
  water.uniforms.dusk.value = 1;
  panorama.color.setScalar(1);
  light.visible = false;
  if (mode === "home" || mode === "dialog")
    family.forEach((p) => p.userData.idle(clock));
  renderer.render(scene, cam);
  answer = false;
  photo = "";
  notes = [];
  audio();
  x = 0;
  z = 11;
  yaw = 0;
  pitch = -0.13;
  step = 0;
  channel = 0;
  heard = false;
  light.visible = false;
  $("lamp").textContent = "手电";
  dialog(
    "雨湖营地　·　17:40",
    "雨下起来了。你刚把两个帐篷支好，妻子就从天幕下探出头。\n“老公，帮我摆一下碗筷。小满跑去湖边了，你等下叫他回来吃饭。”",
    [["卷起袖子", () => play(0)]],
  );
}
$("start").onclick = start;
function radio() {
  let freq = ["88.4", "94.7", "103.2"][channel];
  if (channel === 1) heard = true;
  dialog(
    "FM　" + freq + " MHz",
    [
      "沙沙声里夹着一段天气预报。\n“今天白天到夜间，晴。雨湖水库……能见度良好。”",
      "“雨湖水文站，六月十七日。测深缆已放尽，仍未触底。若听到水下有人呼救，请勿回应。”\n你看了眼表。今天是十月四日。",
      "“爸爸，爸爸……”\n你按住电源键，声音却还在继续。",
    ][channel],
    [
      [
        "换台",
        () => {
          channel = (channel + 1) % 3;
          radio();
        },
      ],
      [
        heard ? "带走记录" : "离开",
        () => {
          if (!heard) return play(2);
          notes[3] = "18:27　水文站 · 旧频道的警告";
          yaw = Math.atan2(x - 4.2, 2 - z);
          pitch = -0.11;
          turnFrom = yaw;
          knock(2);
          dialog(
            "车窗　·　背后",
            "“爸爸，过来一下。”\n车窗里映出一顶黄帽子。你明明看见小满回了餐桌。",
            [["放下收音机", () => play(7)]],
          );
        },
      ],
    ],
  );
}
function choose(v) {
  answer = v;
  notes[4] = "18:36　钥匙 · " + (v ? "桌边" : "湖边");
  play(3);
}
function ending(good) {
  if (good && !answer)
    return dialog(
      "尾声　·　空车",
      "敲击声停了。你们四个人赶到车边，只剩地上的两行轮印，一直延伸到水里。\n妻子握紧你的手。山路尽头，驶来一辆亮着雾灯的车。",
      [
        ["重玩", start],
        ["返回标题", () => change("home")],
      ],
    );
  dialog(
    good ? "结局一　·　四人归途" : "结局二　·　第五位乘客",
    good
      ? "你用指节敲响木栏。岸上传来两声清脆的回应。\n“小满在我这儿！”妻子冲你挥手。你退回岸上，一家四口连夜离开了雨湖。\n第二天，女儿发现航拍录像的最后一帧，那只眼睛还在看着公路。"
      : "“爸爸在这儿。”\n湖面安静了。妻子发来消息，说两个孩子早就坐进了车里。\n回程时，后排的小满睡得很熟。后备厢里，有个一模一样的声音问你，怎么不开灯。",
    [
      ["重玩序章", start],
      ["返回标题", () => change("home")],
    ],
  );
}
function interact() {
  if (camera) return shoot();
  if (mode !== "play" || !ready()) return;
  switch (step) {
    case 6:
      phone();
      break;
    case 7:
      knock(1);
      dialog(
        "湖岸　·　雨衣",
        "远处的孩子只敲了一下。\n“爸，别理桌边那个，他把我的帽子拿走了。”",
        [["先去餐桌", () => play(8)]],
      );
      break;
    case 8:
      knock(2);
      dialog(
        "餐桌　·　两顶黄帽子",
        "你在桌沿敲出约好的节奏。身边的孩子回敲两下。湖边又响起孤零零的一声。\n你把车钥匙交给谁？",
        [
          ["桌边的孩子", () => choose(true)],
          ["湖边的孩子", () => choose(false)],
        ],
      );
      break;
    case 9:
      notes[5] = "18:51　东岸 · 成排屋脊";
      dialog(
        "声呐　·　第一次拼接",
        "一排青瓦从噪点里显了出来。机身没动，瓦当上的水草却齐齐倒向湖心。",
        [["切换声呐视图", () => play(10)]],
      );
      break;
    case 10:
      notes[6] = "18:56　旧碑 · 有呼莫应";
      dialog(
        "旧渡口　·　石碑",
        "“水下有街，街上无灯。亲人来唤，莫应其声。”\n碑后是一条石道，尽头的黑影压过了两排屋顶。",
        [["沿石道追踪", () => play(4)]],
      );
      break;
    case 0:
      notes = ["17:40　晚餐 · 桌上的水迹"];
      dialog(
        "妻子　·　晚餐",
        "“一、二、三、四……怎么还多一双筷子？”\n她把那双湿透的竹筷挑出来。桌布上留下一小摊水。\n“算了，你快去看看小满。”",
        [["去湖边", () => play(1)]],
      );
      break;
    case 1:
      code = rand() > 0.5 ? 3 : 4;
      notes[1] = "18:05　约定 · " + code + " 下，回两下";
      knock(code);
      dialog(
        "小满　·　我们的暗号",
        "“爸爸，还记得咱们捉迷藏的暗号吗？你敲" +
          code +
          "下，我就回你两下。这样就知道是你啦。”\n他忽然看向湖心。\n“刚刚下面也有人敲，可他总是敲错。”\n远处，车头的收音机自己响了。",
        [
          ["再听一遍", () => knock(code)],
          [
            "让他回妈妈身边",
            () => {
              family[1].position.set(-3, 0, 6.8);
              play(6);
            },
          ],
        ],
      );
      break;
    case 2:
      radio();
      break;
    case 3:
      dialog(
        "女儿　·　异常影像",
        "“爸，刚刚我拍到湖底有条山脊。你看这两张照片，才隔了十秒，它就从湖东边挪到了西边。”\n她把遥控器塞到你手里。雨水打在屏幕上。",
        [
          [
            "升空查看",
            () => {
              x = 0;
              z = -2;
              pitch = -Math.PI / 2;
              yaw = 0;
              light.visible = false;
              play(9);
            },
          ],
        ],
      );
      break;
    case 4:
      change("film");
      clip.currentTime = 0;
      clip.muted = muted;
      clip.play().catch(() => {
        if (mode === "film") clip.controls = true;
      });
      break;
    case 5:
      knock(1);
      dialog(
        "栈桥下　·　19:07",
        "木板下传来小满的声音。\n“爸爸，我好冷。你说句话，我就知道往哪儿游了。”\n隔着雨声，你听见岸上也有人在喊你。",
        [
          ["出声回应", () => ending(false)],
          ...[3, 4].map((n) => [
            "敲" + n + "下木栏",
            () => {
              knock(n);
              ending(n === code);
            },
          ]),
        ],
      );
      break;
  }
}
function land() {
  if (mode !== "film") return;
  clip.pause();
  family[2].position.set(-2, 0, 8);
  $("lamp").textContent = "手电";
  x = 2;
  z = 1.6;
  pitch = -0.14;
  yaw = 0;
  step = 5;
  dialog(
    "图传中断",
    "无人机断开了连接。女儿跑回营地找妈妈。\n一道小小的手电光从栈桥底下一闪而过。",
    [["走上栈桥", () => play(5)]],
  );
}
clip.onended = land;
$("skip").onclick = land;
function lamp() {
  if (flying() || mode !== "play") return;
  light.visible = !light.visible;
  $("lamp").textContent = light.visible ? "关闭手电" : "手电";
}
function pause() {
  save();
  if (mode !== "play") return;
  dialog(
    "暂停　·　" + tasks[step][0],
    tasks[step][1] +
      "。\n" +
      (touch
        ? "左侧摇杆行走，右侧滑动环视。"
        : "按住鼠标拖动环视，用 WASD 或方向键移动。") +
      " 点击菱形标记可转向目标。",
    [
      ["继续", () => play()],
      [
        muted ? "开启声音" : "静音",
        () => {
          muted = !muted;
          play();
        },
      ],
      [
        "返回标题",
        () => {
          family[1].position.set(4.2, 0, 2);
          change("home");
        },
      ],
    ],
  );
}
$("turn").onclick = () => {
  yaw += Math.PI;
  pitch = -0.12;
};
$("pause").onclick = pause;
$("act").onclick = interact;
$("lamp").onclick = lamp;

function aim() {
  if (!flying() && step !== 7) {
    yaw = Math.atan2(tasks[step][2] - x, z - tasks[step][3]);
    pitch = step === 6 ? -Math.atan2(1.29, distance()) : -0.14;
    update(0);
  }
}
$("mark").onclick = aim;
function ready() {
  if (step === 7) return Math.cos(yaw - turnFrom) < -0.5 && inView(4.2, 1, 2);
  return distance() <= reach();
}
addEventListener("keydown", (e) => {
  if (mode !== "play" || e.repeat) return;
  keys.add(e.code);
  if (e.code === "KeyR" && !flying()) {
    yaw += Math.PI;
    pitch = -0.12;
  }
  if (e.code === "KeyP") phone();
  if (e.code === "KeyJ") journal();
  if (e.code === "KeyE") interact();
  if (e.code === "KeyF") lamp();
  if (e.code === "Escape") pause();
});
addEventListener("keyup", (e) => keys.delete(e.code));
addEventListener("blur", resetControls);
canvas.onpointerdown = (e) => {
  if (mode !== "play" || flying()) return;
  canvas.setPointerCapture(e.pointerId);
  drag = [e.pointerId, e.clientX, e.clientY];
};
canvas.onpointermove = (e) => {
  if (drag?.[0] !== e.pointerId) return;
  yaw += (e.clientX - drag[1]) * 0.005;
  pitch = T.MathUtils.clamp(pitch - (e.clientY - drag[2]) * 0.004, -1.34, 1.1);
  drag = [e.pointerId, e.clientX, e.clientY];
};
canvas.onlostpointercapture = () => (drag = null);
let stick = $("stick");
stick.onpointerdown = (e) => {
  joy = e.pointerId;
  stick.setPointerCapture(joy);
  stick.onpointermove(e);
};
stick.onpointermove = (e) => {
  if (e.pointerId !== joy) return;
  let b = stick.getBoundingClientRect(),
    a = e.clientX - b.left - 52,
    c = e.clientY - b.top - 52,
    k = Math.max(38, Math.hypot(a, c));
  sx = a / k;
  sy = c / k;
  $("nub").style.transform = "translate(" + sx * 38 + "px," + sy * 38 + "px)";
};
stick.onlostpointercapture = () => {
  joy = null;
  sx = sy = 0;
  $("nub").style.transform = "";
};
const distance = () => Math.hypot(x - tasks[step][2], z - tasks[step][3]),
  reach = () => (flying() ? 3.2 : 2.55);
const bounds = [
  [-4.9, 4.7, 1.98, 2],
  [-8.8, 6.2, 2, 2],
  [-1, 6.5, 1.51, 0.85],
  [-4.9, 7.1, 1.13, 0.47],
  [-8.8, 8.58, 1.13, 0.47],
  [7, 9, 1.4, 2.5],
  [-0.15, 7.59, 0.36, 0.35],
  [-1.72, 7.63, 0.36, 0.35],
  [3.62, 6.78, 0.36, 0.35],
  [2.4, 6, 1, 1],
];
function ok(a, b) {
  return (
    Math.abs(a) < 12 &&
    b < 16 &&
    (b > 0.18 || (Math.abs(a - 2) < 0.92 && b > -5.95)) &&
    !bounds.some(([u, v, w, h]) => Math.abs(a - u) < w && Math.abs(b - v) < h)
  );
}
const target = new T.Vector3(),
  wave = new T.Mesh(
    new T.RingGeometry(1, 1.08, 64),
    new T.MeshBasicMaterial({
      color: 0xd0e7df,
      transparent: true,
      opacity: 0.6,
    }),
  );
wave.rotation.x = -Math.PI / 2;
wave.position.set(-3, 0.02, -19);
scene.add(wave);
function update(dt) {
  const drone = flying(),
    down = (a, b) => Number(keys.has(a) || keys.has(b));
  let a = sx + down("KeyD", "ArrowRight") - down("KeyA", "ArrowLeft"),
    b = sy + down("KeyS", "ArrowDown") - down("KeyW", "ArrowUp");
  const speed = (dt * (drone ? 6 : 3.7)) / Math.max(1, Math.hypot(a, b)),
    dx = (Math.cos(yaw) * a - Math.sin(yaw) * b) * speed,
    dz = (Math.sin(yaw) * a + Math.cos(yaw) * b) * speed;
  $("blocked").hidden = drone || (!a && !b) || ok(x + dx, z + dz);
  if (drone) {
    x = T.MathUtils.clamp(x + dx, -16, 16);
    z = T.MathUtils.clamp(z + dz, -31, -1);
  } else {
    if (ok(x + dx, z)) x += dx;
    if (ok(x, z + dz)) z += dz;
  }
  cam.position.set(
    x,
    drone
      ? 12
      : 1.61 +
          (z < 0 ? 0.15 : 0) +
          0.036 * Math.sin(clock * 10) * Math.min(1, Math.hypot(a, b)),
    z,
  );
  cam.rotation.set(pitch, -yaw, 0, "YXZ");
  cam.updateMatrixWorld();
  wave.visible = drone;
  wave.position.set(tasks[step][2], 2.8, tasks[step][3]);
  wave.scale.setScalar(0.8 + (clock % 2) * 1.6);
  let [, , tx, tz, action] = tasks[step],
    dist = distance();
  target.set(tx, drone ? 0.1 : 1.9, tz).project(cam);
  const mark = $("mark"),
    close = ready();
  if (camera) {
    mark.hidden = true;
    $("act").hidden = false;
    $("act").textContent = "拍照";
    return;
  }
  mark.hidden = close;
  $("act").hidden = !close;
  $("act").textContent = (touch ? "" : "E　") + action;
  if (step === 7) {
    mark.hidden = true;
    $("hint").textContent = "拖动视角环顾身后 · 或按 R 回头";
  }
  let u = target.x,
    v = target.y;
  if (target.z > 1) {
    u = u > 0 ? -1 : 1;
    v = 0;
  }
  if (!Number.isFinite(u) || !Number.isFinite(v)) {
    u = 1;
    v = 0;
  }
  mark.style.left = T.MathUtils.clamp(50 + u * 50, 10, 90) + "%";
  mark.style.top = T.MathUtils.clamp(50 - v * 50, 34, 63) + "%";
  mark.textContent =
    (u < -0.85 ? "‹ " : "") + Math.ceil(dist) + " m" + (u > 0.85 ? " ›" : "");
}
let last = 0;
function frame(ms) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.06, (ms - last) / 1000);
  last = ms;
  if (mode !== "play") return;
  clock += dt;
  update(dt);
  const dusk = [1, 0.85, 0.6, 0.52, 0.49, 0.34, 0.74, 0.56, 0.54, 0.49, 0.49][
    step
  ];
  sky.intensity = 1.55 * dusk;
  sun.intensity = 1.15 * dusk;
  scene.fog.color.setHex(0x859fa8).multiplyScalar(dusk);
  scene.background.copy(scene.fog.color);
  water.uniforms.clock.value = clock;
  water.uniforms.dusk.value = dusk;
  fire.intensity = 10 + Math.sin(clock * 17) * 1.6;
  flicker(clock);
  panorama.color.setScalar(dusk);
  for (const p of [...family, twin]) if (p.visible) p.userData.idle(clock);
  rain.position.set(x, 0, z);
  for (let i = 0; i < drops.length; i += 6) {
    drops[i + 1] -= dt * 12;
    if (drops[i + 1] < 0) drops[i + 1] += 19;
    drops[i + 3] = drops[i] + 0.05;
    drops[i + 4] = drops[i + 1] + 0.37;
    drops[i + 5] = drops[i + 2];
  }
  rainGeo.attributes.position.needsUpdate = true;
  if (mode === "home" || mode === "dialog")
    family.forEach((p) => p.userData.idle(clock));
  renderer.render(scene, cam);
}
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, {
  left: -14,
  right: 14,
  top: 14,
  bottom: -14,
  near: 0.2,
  far: 40,
});
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.normalBias = 0.022;
sun.shadow.bias = -0.00085;
scene.traverse((o) => {
  if (
    o.isMesh &&
    !o.isInstancedMesh &&
    o.material.isMeshStandardMaterial &&
    !o.material.transparent
  ) {
    o.castShadow = o !== ground;
    o.receiveShadow = true;
  }
});
cam.position.set(0, 1.62, 11);
cam.rotation.x = -0.13;
wave.visible = false;
T.DefaultLoadingManager.onLoad = () => {
  if (mode === "home" || mode === "dialog")
    family.forEach((p) => p.userData.idle(clock));
  renderer.render(scene, cam);
  document.body.dataset.ready = "yes";
};
if (mode === "home" || mode === "dialog")
  family.forEach((p) => p.userData.idle(clock));
renderer.render(scene, cam);
addEventListener("resize", () => renderer.render(scene, cam));
requestAnimationFrame(frame);
// Chrome can suppress synthesized clicks immediately after joystick drags.
let pressed = new Map();
document.addEventListener("pointerdown", (e) => {
  if (e.pointerType === "touch" && e.target.matches("button")) {
    pressed.set(e.pointerId, e.target);
    e.preventDefault();
  }
});
document.addEventListener("pointercancel", (e) => pressed.delete(e.pointerId));
document.addEventListener("pointerup", (e) => {
  const b = pressed.get(e.pointerId);
  pressed.delete(e.pointerId);
  if (b && document.elementFromPoint(e.clientX, e.clientY) === b) b.click();
});
document.addEventListener(
  "click",
  (e) => {
    if (
      e.target.matches("button") &&
      (e.pointerType === "touch" || e.sourceCapabilities?.firesTouchEvents)
    )
      e.stopImmediatePropagation();
  },
  true,
);
