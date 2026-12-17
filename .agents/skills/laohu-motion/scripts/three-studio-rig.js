import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {createRng} from './cinema-kit.js';

export const STUDIO_PALETTES = Object.freeze({
  cold_silicon: {background: '#101723', horizon: '#344553', key: '#e8f5ff', fill: '#84cfe1', rim: '#ffb76a'},
  warm_atelier: {background: '#211914', horizon: '#584638', key: '#ffe8bc', fill: '#a3c0c9', rim: '#ff9958'},
  studio_neutral: {background: '#1a1c20', horizon: '#45484b', key: '#f8f4ef', fill: '#cbd4df', rim: '#eee5d7'},
});
const colors = name => STUDIO_PALETTES[name] ?? STUDIO_PALETTES.cold_silicon;

// The returned texture owns the PMREM render target. Call texture.dispose() on retirement.
export function buildProceduralEnvTexture(renderer, paletteName = 'cold_silicon') {
  const p = colors(paletteName);
  const studio = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  try {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(20,32,16), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false,
      uniforms: {base: {value: new THREE.Color(p.background)}, horizon: {value: new THREE.Color(p.horizon)}},
      vertexShader: 'varying float level; void main(){level=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform vec3 base,horizon; varying float level; void main(){gl_FragColor=vec4(mix(base,horizon,0.58*exp(-8.*abs(level))),1.);}',
    }));
    studio.add(dome);
    function panel(x,y,z,w,h,color,power) {
      const material = new THREE.MeshBasicMaterial({color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide});
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w,h), material);
      mesh.position.set(x,y,z);
      mesh.lookAt(0,0,0);
      studio.add(mesh);
    }
    panel(-3,5,3,5,3,p.key,4.2);
    panel(4,1,2,3,4,p.fill,1.6);
    panel(0,2,-5,6,0.5,p.rim,3.2);
    const target = pmrem.fromScene(studio, 0.025, 0.1, 40);
    function release() {
      target.texture.removeEventListener('dispose', release);
      target.dispose();
    }
    target.texture.addEventListener('dispose', release);
    return target.texture;
  } finally {
    for (const mesh of studio.children) { mesh.geometry.dispose(); mesh.material.dispose(); }
    pmrem.dispose();
  }
}

export function createThreeStudioRig({canvas, width = 1920, height = 1080, palette = 'cold_silicon',
  fov = 34, fogDensity = 0.032, bloom = {}, exposure = 1.06, shadows = true, preserveDrawingBuffer = true} = {}) {
  const p = colors(palette);
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer});
  renderer.setSize(width,height,false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = shadows;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(p.background);
  scene.fog = new THREE.FogExp2(p.background, fogDensity);
  try { scene.environment = buildProceduralEnvTexture(renderer, palette); }
  catch (error) { renderer.dispose(); throw error; }
  const env = scene.environment;
  const camera = new THREE.PerspectiveCamera(fov, width/height, 0.05, 120);
  camera.position.set(0,0.4,7.5); camera.lookAt(0,0,0);
  function light(color, intensity, x,y,z) {
    const lamp = new THREE.DirectionalLight(color, intensity);
    lamp.position.set(x,y,z);
    scene.add(lamp);
    return lamp;
  }
  const lights = {key: light(p.key,2.8,-3,5,4), fill: light(p.fill,1.2,4,1,2), rim: light(p.rim,2.1,1,3,-4)};
  lights.key.castShadow = shadows;
  lights.key.shadow.mapSize.set(1024,1024);
  lights.key.shadow.normalBias = 0.025;
  let composer = null, bloomPass = null, disposed = false;
  function releaseComposer() {
    if (!composer) return;
    for (const pass of composer.passes) pass.dispose?.();
    composer.dispose();
    composer = bloomPass = null;
    renderer.setRenderTarget(null);
  }
  try {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene,camera));
    if (bloom !== false && bloom !== null) {
      bloomPass = new UnrealBloomPass(new THREE.Vector2(width,height), bloom.strength ?? 0.36,
        bloom.radius ?? 0.42, bloom.threshold ?? 0.86);
      composer.addPass(bloomPass);
    }
    composer.addPass(new OutputPass());
  } catch { releaseComposer(); }
  return {
    THREE, RoundedBoxGeometry, renderer, scene, camera, lights,
    get composer() { return composer; },
    get bloomPass() { return bloomPass; },
    setSize(w,h) {
      renderer.setSize(w,h,false);
      camera.aspect = w/h; camera.updateProjectionMatrix();
      try { composer?.setSize(w,h); } catch { releaseComposer(); }
    },
    render() {
      if (composer) {
        const autoClear = renderer.autoClear;
        try { composer.render(0); return; }
        catch {
          releaseComposer();
          renderer.autoClear = autoClear;
          renderer.setScissorTest(false);
          renderer.clear();
        }
      }
      renderer.render(scene,camera);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      scene.dispatchEvent({type:'dispose'});
      releaseComposer();
      env.dispose();
      scene.environment = null;
      for (const lamp of Object.values(lights)) { lamp.dispose(); scene.remove(lamp); }
      renderer.dispose();
    },
  };
}

export function createDepthLayers(scene, {palette = 'cold_silicon', count = 24, seed = 41} = {}) {
  const p = colors(palette), rand = createRng(seed);
  const fgGroup = new THREE.Group(), heroGroup = new THREE.Group(), bgGroup = new THREE.Group();
  scene.add(bgGroup,heroGroup,fgGroup);
  const grid = new THREE.GridHelper(30,32,p.horizon,p.horizon);
  grid.position.set(0,-2,-5);
  grid.material.transparent = true; grid.material.opacity = 0.24;
  grid.material.depthWrite = false;
  bgGroup.add(grid);
  function haze(group,n,foreground) {
    const xyz = [];
    for (let i = 0; i < n; i++) {
      xyz.push((rand()-0.5)*(foreground ? 10 : 20), (rand()-0.5)*(foreground ? 6 : 11),
        foreground ? 1 + 2.5*rand() : -6 - 8*rand());
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    const material = new THREE.ShaderMaterial({
      uniforms: {tint: {value:new THREE.Color(foreground ? p.fill : p.rim)}, size: {value:foreground ? 42 : 140}},
      transparent:true, depthWrite:false, blending:THREE.AdditiveBlending,
      vertexShader:'uniform float size;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(size/max(0.1,-p.z),1.,28.);}',
      fragmentShader:'uniform vec3 tint;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(tint,.18*(1.-smoothstep(.02,.5,r)));}',
    });
    group.add(new THREE.Points(geometry,material));
  }
  haze(fgGroup,count,true);
  haze(bgGroup,12,false);
  function dispose() {
    scene.removeEventListener('dispose',dispose);
    for (const group of [fgGroup,bgGroup]) {
      for (const mesh of group.children) { mesh.geometry.dispose(); mesh.material.dispose(); }
      group.clear();
    }
    scene.remove(fgGroup,heroGroup,bgGroup);
  }
  scene.addEventListener('dispose',dispose);
  return {fgGroup,heroGroup,bgGroup,dispose,update(t) {
    fgGroup.position.set(0.18*Math.sin(t*0.24),0.09*Math.sin(t*0.31),0);
    bgGroup.position.x = -0.06*Math.sin(t*0.24);
  }};
}
