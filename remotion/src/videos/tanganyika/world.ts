// Tanganyika Laughter Epidemic (1962): Kashasha girls school, Lake Victoria,
// spread, closure, villages, doctors, yawn analogy, mass psychogenic illness,
// independence expectations, fading, calm callback. Respectful, no captions.
// Bridge look values unchanged (day az75/el48, golden az6/el7).
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";
import { Batch, boxGeo, V, lam, prop, Kit, kitClone } from "./build";
import { beam, ctex, planksHD, grassHD, cloudHD, roofHD } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage, splashFx, sparkFx } from "./cast";
import { FPS, D0, SHOTS, camAt, smooth, clamp01, FOREGROUND, ShotDef } from "./story";

const KENNEY = ["tree_oak", "tree_default", "tree_fat", "tree_cone", "tree-high-round", "plant_bushLarge",
  "plant_bush", "hedge", "flower_redA", "flower_yellowA", "flower_purpleA", "grass_large", "grass"];
let kitP: Promise<Kit> | null = null;
export const loadKit = () => {
  if (!kitP) {
    const loader = new GLTFLoader();
    kitP = Promise.all(KENNEY.map((n) => loader.loadAsync(staticFile(`bridge/kenney/${n}.glb`)).then((g) => [n, g.scene] as const).catch(() => [n, null] as const)))
      .then((list) => Object.fromEntries(list.filter((e) => e[1]).map(([n, s]) => [n, s!])) as Kit);
  }
  return kitP;
};
const discTex = () => ctex("sunDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 128 - 128, 128, 128);
});
const haloTex = () => ctex("sunHalo", 256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = Math.hypot(x - 127.5, y - 127.5) / 128;
    const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
    const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
  }
  g.putImageData(im, 0, 0);
});
const SUN_SHOT: Record<number, { az?: number; el?: number }> = {}; // locked look: day az75/el48, golden az6/el7 from lights.ts
function quadUp(x0: number, x1: number, z0: number, z1: number, u: number, v: number, dy = 0) {
  const y = D0 + dy, g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
}
const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  return m;
};
const bx = (mat: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) =>
  mesh(boxGeo(V(x0, y0, z0), V(x1, y1, z1), 0), mat);
const sph = (mat: THREE.Material, r: number, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1) => {
  const m = mesh(new THREE.SphereGeometry(r, 18, 14), mat, x, y, z); m.scale.set(sx, sy, sz); return m;
};
const cyl = (mat: THREE.Material, r0: number, r1: number, h: number, x: number, y: number, z: number, seg = 16) =>
  mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat, x, y, z);
const cableBetween = (mat: THREE.Material, a: THREE.Vector3, b: THREE.Vector3, r = 0.045) => {
  const d = b.clone().sub(a), len = d.length();
  const m = mesh(new THREE.CylinderGeometry(r, r, len, 8), mat);
  m.position.copy(a).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return m;
};

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<"day" | "golden", THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private fgs: { o: THREE.Object3D; a: number; b: number }[] = [];
  private exterior = new THREE.Group(); private classroom = new THREE.Group();
  private village = new THREE.Group(); private clinic = new THREE.Group();
  private gate = new THREE.Group(); private dial = new THREE.Group(); private needle = new THREE.Group();
  private flagG = new THREE.Group(); private books = new THREE.Group(); private kettle = new THREE.Group();
  private clockHands = new THREE.Group(); private pages: THREE.Mesh[] = []; private birds: THREE.Mesh[] = [];
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph2 = new THREE.Sphere();

  constructor(kit: Kit) {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    R.add(this.sky);
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.4, 2.4), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, depthTest: true,
      transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    this.fill = new THREE.DirectionalLight("#9fb8ff", 0.35);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);
    this.cloudMaps = { day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)), golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)) };
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.3, d = 620 + (i % 3) * 60;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      const w = 130 + (i % 4) * 30;
      m.position.set(Math.cos(a) * d, 120 + (i % 4) * 38, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK); this.clouds.push(m); R.add(m);
    }

    const M = (key: string, color: string) => lam(key, () => ({ color }));
    const cream=M("cream","#f0d9a8"), white=M("white","#f7f2e4"), stone=M("stone","#b8ab94");
    const wood=lam("woodBeam",()=>({map:beam()})), planks=lam("planksHD",()=>({map:planksHD()}));
    const glass=M("glass","#7fb6c9"), red=M("red","#c0353a"), terra=M("terra","#b85c38");
    const grass=M("grass","#6f9a48"), grassD=M("grassD","#527a38"), sand=M("sand","#d9bd8a");
    const lakeM=M("lake","#3a86b8"), hillM=M("hill","#5d8a4a"), thatch=M("thatch","#c9a45a");
    const dark=M("dark","#3a2f28"), blackboard=M("board","#2e6a4a"), blue=M("blue","#2f5f8f");
    const yellow=M("yellow","#e8b93a"), green=M("green","#2f7a3e"), steel=M("steel","#8d949c");

    // ---------- exterior: ground, Lake Victoria, hills, school ----------
    {
      const G=this.exterior;
      G.add(bx(grass,-45,-0.08,-16,45,0,22));
      G.add(bx(sand,-2.2,0,-8,2.2,0.04,14)); // schoolyard path
      G.add(bx(lakeM,-60,-0.06,-55,60,0.02,-13.5)); // Lake Victoria
      for(let i=0;i<7;i++){const h=sph(hillM,9,-42+i*14,0,-34-(i%2)*6,1.4,0.42,0.8);h.castShadow=false;G.add(h);}
      for(let i=0;i<10;i++){const w=sph(white,1,-24+i*5.2,0.06,-19-(i%3)*3,1.7,0.1,0.5);w.castShadow=false;G.add(w);}
      // canoe on the lake
      const canoe=new THREE.Group(); canoe.position.set(-11,0.15,-20); canoe.rotation.y=0.4;
      canoe.add(bx(wood,-2.2,0,-0.4,2.2,0.45,0.4)); canoe.add(bx(terra,-2.5,0.2,-0.25,-2.1,0.6,0.25)); canoe.add(bx(terra,2.1,0.2,-0.25,2.5,0.6,0.25));
      G.add(canoe);
      // school building (no sign, no captions)
      const S=new THREE.Group(); S.position.set(0,0,-9);
      S.add(bx(cream,-6.7,0,-2,6.7,4.6,2));
      S.add(bx(stone,-6.9,0,1.9,6.9,0.5,2.25));
      const roof=mesh(new THREE.ConeGeometry(7.2,2.6,4),lam("schoolRoof",()=>({map:roofHD("#a34a3a",false)})),0,5.9,0);
      roof.rotation.y=Math.PI/4; roof.scale.set(1.35,1,0.55); S.add(roof);
      for(let i=0;i<5;i++){const x=-5.2+i*2.6; if(Math.abs(x)<1.4) continue;
        S.add(bx(white,x-0.75,1.9,2.0,x+0.75,3.7,2.12)); S.add(bx(glass,x-0.6,2.05,2.12,x+0.6,3.55,2.2));}
      S.add(bx(wood,-0.95,0,2.0,0.95,3.1,2.18)); // door
      S.add(bx(stone,-1.5,0,2.2,1.5,0.28,3.1)); // step
      G.add(S);
      // fence + animated gate
      for(const sx of [-1,1]) for(let i=0;i<6;i++) G.add(bx(wood,sx*(2.4+i*1.5)-0.09,0,-3.4,sx*(2.4+i*1.5)+0.09,1.25,-3.22));
      for(const sx of [-1,1]) G.add(bx(wood,sx>0?2.3:-11,0.85,-3.38,sx>0?11:-2.3,1.0,-3.24));
      const gate=this.gate; gate.position.set(-2.2,0,-3.3);
      for(let i=0;i<4;i++) gate.add(bx(terra,0.25+i*1.05,0.1,-0.08,0.45+i*1.05,1.35,0.08));
      gate.add(bx(terra,0.1,0.95,-0.1,4.3,1.12,0.1)); gate.add(bx(terra,0.1,0.3,-0.1,4.3,0.47,0.1));
      G.add(gate);
      const b=new Batch();
      for(const [x,z,h] of [[-11,-6,7],[11,-6,8],[-14,-12,9],[14,-12,7],[-9,4,6],[9.5,5,6.5]] as const) prop(b,kit,"tree_oak",x,0,z,h);
      for(let i=0;i<14;i++) prop(b,kit,i%3?"flower_redA":"flower_yellowA",-10+i*1.55,0,5.6+(i%2),0.55);
      for(let i=0;i<8;i++) prop(b,kit,"plant_bush",-12+i*3.4,0,-4.6,1.1);
      b.build(G,false);
      R.add(G);
    }
    // ---------- classroom / dormitory interior ----------
    {
      const G=this.classroom;
      G.add(bx(planks,-16,-0.08,-9,16,0,16));
      G.add(bx(cream,-16,0,-8.6,16,9,-8.2));
      G.add(bx(blackboard,-5.6,2.6,-8.15,5.6,6.2,-7.95));
      G.add(bx(wood,-5.8,2.4,-8.1,5.8,2.62,-7.9));
      for(const sx of [-1,1]){G.add(bx(white,sx*10.5-1.6,2.6,-8.15,sx*10.5+1.6,6.0,-8.0));G.add(bx(glass,sx*10.5-1.35,2.85,-8.0,sx*10.5+1.35,5.75,-7.9));}
      // desks in rows + dorm beds at sides
      for(let r=0;r<3;r++) for(let c=0;c<5;c++){const x=-4.8+c*2.4,z=3.1-r*1.9;
        G.add(bx(wood,x-0.85,0.58,z-0.42,x+0.85,0.70,z+0.42));
        G.add(bx(dark,x-0.75,0,z-0.32,x-0.6,0.72,z+0.32)); G.add(bx(dark,x+0.6,0,z-0.32,x+0.75,0.72,z+0.32));
        G.add(bx(c%2?blue:red,x-0.32,0.70,z-0.2,x+0.32,0.79,z+0.2));}
      for(const sx of [-1,1]) for(let i=0;i<2;i++){const x=sx*8.6,z=1.5-i*3.4;
        G.add(bx(wood,x-0.9,0.35,z-1.5,x+0.9,0.62,z+1.5)); G.add(bx(white,x-0.8,0.62,z-1.4,x+0.8,0.8,z+1.4));
        G.add(bx(blue,x-0.8,0.8,z-0.2,x+0.8,0.92,z+1.4)); G.add(bx(white,x-0.55,0.8,z-1.35,x+0.55,0.98,z-0.85));}
      // wall clock (hands animated in shot 4)
      const clock=new THREE.Group(); clock.position.set(7.6,6.6,-7.9);
      const face=cyl(white,0.95,0.95,0.14,0,0,0,24); face.rotation.x=Math.PI/2; clock.add(face);
      const rim=mesh(new THREE.TorusGeometry(0.95,0.09,8,28),dark,0,0,0.08); clock.add(rim);
      this.clockHands.position.set(0,0,0.14);
      this.clockHands.add(bx(dark,-0.05,0,-0.03,0.05,0.72,0.03));
      const minH=bx(red,-0.035,0,-0.03,0.035,0.85,0.03); minH.rotation.z=2.1; this.clockHands.add(minH);
      clock.add(this.clockHands); G.add(clock);
      R.add(G);
    }
    // ---------- village huts ----------
    {
      const G=this.village;
      G.add(bx(grass,-45,-0.08,-16,45,0,22));
      G.add(bx(sand,-14,0,-1.4,14,0.04,1.6));
      const hut=(x:number,z:number,s:number,col:string)=>{
        const H=new THREE.Group(); H.position.set(x,0,z); H.scale.setScalar(s);
        const wall=cyl(M("hut"+col,col),2.1,2.3,2.4,0,1.2,0,14); H.add(wall);
        H.add(mesh(new THREE.ConeGeometry(3.1,2.0,14),thatch,0,3.4,0));
        H.add(bx(dark,-0.5,0,2.05,0.5,1.6,2.25));
        G.add(H);
      };
      hut(-8.5,-6.5,1.15,"#e8d3ac"); hut(0,-8.5,1.3,"#dfc294"); hut(8.5,-6.5,1.1,"#e8d3ac");
      hut(-13,-3,0.95,"#d9b982"); hut(13,-3,0.95,"#dfc294");
      const b=new Batch();
      for(const [x,z,h] of [[-11,-9,8],[11,-9,7],[-6,-11,9],[6,-11,8]] as const) prop(b,kit,"tree_fat",x,0,z,h);
      b.build(G,false);
      R.add(G);
    }
    // ---------- clinic table: test tubes, jars, microscope-ish ----------
    {
      const G=this.clinic;
      G.add(bx(planks,-16,-0.08,-9,16,0,16));
      G.add(bx(cream,-16,0,-8.6,16,9,-8.2));
      G.add(bx(white,-4.6,0.95,-1.2,4.6,1.12,1.0));
      for(const sx of [-1,1]) G.add(bx(steel,sx*4.2-0.12,0,-0.9,sx*4.2+0.12,0.95,0.7));
      const cols=["#6cc0f0","#e86e78","#8ad06a","#e8b93a","#b48ad0"];
      for(let i=0;i<5;i++){const x=-3.4+i*0.85;
        const tube=cyl(glass,0.17,0.17,1.05,x,1.65,-0.5,12); G.add(tube);
        G.add(cyl(M("liq"+i,cols[i]),0.13,0.13,0.55,x,1.42,-0.5,10));}
      for(let i=0;i<3;i++){const x=1.6+i*1.15; G.add(cyl(glass,0.42,0.42,0.95,x,1.6,-0.5,14)); G.add(cyl(terra,x*0+0.44,0.44,0.16,x,2.12,-0.5,14));}
      // microscope silhouette
      const mic=new THREE.Group(); mic.position.set(3.9,1.12,0.35);
      mic.add(bx(dark,-0.5,0,-0.35,0.5,0.14,0.35));
      const tube2=cyl(dark,0.14,0.17,1.25,0,0.85,0,12); tube2.rotation.z=0.5; mic.add(tube2);
      mic.add(bx(steel,-0.55,0.42,-0.3,0.55,0.52,0.3));
      G.add(mic);
      // water jug + food bowl (searched, nothing found)
      G.add(sph(terra,0.62,-4.0,1.55,0.4,1,1.15,1)); G.add(cyl(terra,0.22,0.3,0.5,-4.0,2.25,0.4,12));
      G.add(sph(blue,0.62,0.4,1.22,0.45,1,0.42,1));
      R.add(G);
    }
    // ---------- volume dial (yawn analogy) ----------
    {
      const D=this.dial; D.position.set(0,4.9,-6.4);
      const face=cyl(white,1.85,1.85,0.22,0,0,0,32); face.rotation.x=Math.PI/2; D.add(face);
      D.add(mesh(new THREE.TorusGeometry(1.85,0.14,10,40),dark,0,0,0.12));
      for(let i=0;i<=6;i++){const a=Math.PI*0.78-i*(Math.PI*0.56/6);
        D.add(bx(i>4?red:dark,Math.cos(a)*1.42-0.07,Math.sin(a)*1.42-0.07,0.14,Math.cos(a)*1.42+0.07,Math.sin(a)*1.42+0.07,0.24));}
      this.needle.position.set(0,0,0.2);
      this.needle.add(bx(red,-0.09,0,-0.04,0.09,1.5,0.04));
      D.add(this.needle);
      D.add(sph(dark,0.24,0,0,0.24));
      R.add(D);
    }
    // ---------- Tanganyika flag + book stacks ----------
    {
      const F=this.flagG; F.position.set(3.9,0,-4.4);
      F.add(cyl(steel,0.07,0.09,8.2,0,4.1,0,10));
      // 1961 Tanganyika flag: green, yellow-edged black central stripe
      F.add(bx(green,0.1,6.05,-0.04,3.5,7.95,0.04));
      F.add(bx(yellow,0.1,6.62,-0.06,3.5,7.38,0.06));
      F.add(bx(M("flagBlack","#1c1c22"),0.1,6.76,-0.08,3.5,7.24,0.08));
      R.add(F);
      const B=this.books;
      const bookCols=[red,blue,green,yellow,terra];
      for(const bx0 of [-2.9,2.9]) for(let i=0;i<6;i++)
        B.add(bx(bookCols[i%5],bx0-0.55+(i%2)*0.1,i*0.3,0.2,bx0+0.55+(i%2)*0.1,i*0.3+0.26,0.95));
      R.add(B);
    }
    // ---------- calendar pages + birds + kettle ----------
    {
      for(let i=0;i<12;i++){
        const pg=mesh(new THREE.PlaneGeometry(0.55,0.75),new THREE.MeshBasicMaterial({color:i%3?"#f7f2e4":"#e8d9b8",side:THREE.DoubleSide}));
        pg.castShadow=false; pg.layers.set(NOINK); this.pages.push(pg); R.add(pg);
      }
      for(let i=0;i<5;i++){
        const bd=mesh(new THREE.ConeGeometry(0.22,0.85,6),dark,0,0,0);
        bd.castShadow=false; this.birds.push(bd); R.add(bd);
      }
      const K=this.kettle; K.position.set(2.0,0,2.4);
      K.add(bx(wood,-0.85,0,-0.65,0.85,0.85,0.65));
      K.add(sph(steel,0.62,0,1.35,0,1,0.92,1));
      const spout=cyl(steel,0.1,0.2,0.85,-0.62,1.55,0,10); spout.rotation.z=0.85; K.add(spout);
      K.add(mesh(new THREE.TorusGeometry(0.42,0.07,8,20,Math.PI),dark,0,1.82,0));
      K.add(cyl(dark,0.16,0.2,0.22,0,1.95,0,12));
      R.add(K);
    }
    for (const fg of FOREGROUND) {
      const o = kitClone(kit, fg.kit, fg.s ?? 1);
      if (!o) continue;
      o.position.set(...fg.pos); o.rotation.y = fg.yaw ?? 0; o.visible = false;
      this.fgs.push({ o, a: fg.a, b: fg.b }); R.add(o);
    }
  }

  private shotSun(id: number, s: ShotDef, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad(SUN_SHOT[id]?.az ?? L.az), el = THREE.MathUtils.degToRad(SUN_SHOT[id]?.el ?? L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], tau = s.tau(t), L = LIGHTS[s.light];
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    let Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    if (s.light === "golden") Rr = Math.max(Rr, 30);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    this.fill.intensity = 0;
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK[s.light].bounce); TONE.uSat.value = LOOK[s.light].sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    const showSun = s.light === "golden";
    this.sunDisc.visible = this.sunHalo.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
      this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.7)));
      this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(24)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(1.3);
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat.map = this.cloudMaps[s.light][i % 4];
      m.visible = ![3,4,5,9,10,11].includes(id);
    }
    for (const g of this.fgs) g.o.visible = f >= g.a && f < g.b && g.a < s.b && g.b > s.a;

    // ---- sets per shot ----

    // ---- sets per shot ----
    this.exterior.visible = [1,2,5,6,8,11,12,13,14].includes(id);
    this.classroom.visible = [3,4,10].includes(id);
    this.village.visible = id===6 || id===7;
    if(id===6) this.exterior.visible=false;
    this.clinic.visible = id===9;
    this.dial.visible = id===10;
    this.flagG.visible = id===2 || id===12 || id===14;
    this.books.visible = id===12;
    this.kettle.visible = id===14;
    // gate: open 0.55 normally; shot5 swings shut (0.55->0), shot7 reopens then shuts, 13/14 calm ajar
    let gateA=0.55;
    if(id===5) gateA=0.55*(1-smooth((tau-24.6)/1.0));
    if(id===7) gateA=0.55*smooth((tau-32.8)/0.8)*(1-smooth((tau-34.8)/0.8));
    if(id===13||id===14) gateA=0.18;
    this.gate.rotation.y=gateA;
    this.needle.rotation.z = id===10 ? 2.0-2.9*smooth((tau-46.2)/1.6) : 2.0;
    this.clockHands.rotation.z = id===4 ? -(tau-16.4)*1.4 : 0;
    this.flagG.rotation.y = Math.sin(t*1.6)*0.06;
    this.pages.forEach((pg,i)=>{
      pg.visible=id===13;
      if(!pg.visible) return;
      const cyc=((t*0.22)+i/12)%1;
      pg.position.set(-7+((i*53)%140)/10, 7.2-cyc*6.6, -2+((i*37)%60)/10);
      pg.rotation.set(t*(1.5+i%3), t*2+i, i*0.7);
    });
    this.birds.forEach((bd,i)=>{
      bd.visible=id===13||id===14;
      if(!bd.visible) return;
      const cyc=((t*0.07)+i/5)%1;
      bd.position.set(-14+cyc*28, 7.6+Math.sin(t*2+i*2)*0.35+(i%3)*0.6, -13-i*1.4);
      bd.rotation.set(0,0,-Math.PI/2+Math.sin(t*7+i)*0.25);
    });

    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, t, { pos: cam.position, right }, 0);
    splashFx(tau, st); sparkFx(tau, st, 0);
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const tint = s.light === "golden" ? "#ffcf9e" : "#ffffff";
    let ai = 0;
    const used: Actor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph2.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      if (a.mat.emissiveMap) a.mat.emissive.set(tint);
      a.mesh.castShadow = L.actorShadow;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph2.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const e2 = this.fx(fi++);
      e2.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e2.use(!!p.soft);
      e2.mesh.visible = true;
      e2.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e2.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { e2.mesh.quaternion.copy(cam.quaternion); e2.mesh.rotateZ(p.rot ?? 0); }
      e2.mesh.scale.set(p.w, p.h, 1);
      fused.push(e2);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e2 of fused) e2.bind();
    return focus;
  }
}
