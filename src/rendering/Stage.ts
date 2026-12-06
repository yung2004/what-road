import * as THREE from 'three';
import { IS_SMALL } from '../core/platform';
import type { ThemeId } from '../core/types';
import { snowTheme, visualConfig, type SkyConfig } from '../config/visuals';
import { Renderer } from './Renderer';
import { Snowfall } from './Snowfall';
import { createSkyTexture } from './textures';

/** Scene graph, camera, lighting, sky, fog and weather. */
export class Stage {
  readonly scene = new THREE.Scene();
  readonly camera: THREE.PerspectiveCamera;
  readonly renderer: Renderer;
  readonly maxAniso: number;

  private readonly hemi: THREE.HemisphereLight;
  private readonly sun: THREE.DirectionalLight;
  private readonly fill: THREE.DirectionalLight;
  private readonly snow: Snowfall;
  private readonly skyTextures = new Map<ThemeId, THREE.CanvasTexture>();
  private theme: ThemeId | null = null;

  constructor(container: HTMLElement) {
    this.renderer = new Renderer(container);
    this.maxAniso = this.renderer.maxAnisotropy;

    const { camera: camCfg, fog, lights } = visualConfig;
    this.camera = new THREE.PerspectiveCamera(
      camCfg.fov,
      window.innerWidth / window.innerHeight,
      camCfg.near,
      camCfg.far,
    );
    this.camera.position.set(camCfg.menuPos.x, camCfg.menuPos.y, camCfg.menuPos.z);

    this.scene.fog = new THREE.Fog(fog.color, fog.near, fog.far);

    this.hemi = new THREE.HemisphereLight(lights.hemiSky, lights.hemiGround, lights.hemiIntensity);
    this.scene.add(this.hemi);

    this.sun = new THREE.DirectionalLight(lights.sunColor, lights.sunIntensity);
    this.sun.position.set(lights.sunOffset.x, lights.sunOffset.y, lights.sunOffset.z);
    this.sun.castShadow = true;
    const shadowSize = IS_SMALL ? visualConfig.renderer.shadowMapSizeSmall : visualConfig.renderer.shadowMapSize;
    this.sun.shadow.mapSize.set(shadowSize, shadowSize);
    this.sun.shadow.camera.left = -lights.shadowBounds;
    this.sun.shadow.camera.right = lights.shadowBounds;
    this.sun.shadow.camera.top = lights.shadowBounds;
    this.sun.shadow.camera.bottom = -lights.shadowBounds;
    this.sun.shadow.camera.near = lights.shadowNear;
    this.sun.shadow.camera.far = lights.shadowFar;
    this.sun.shadow.bias = lights.shadowBias;
    this.sun.shadow.normalBias = lights.shadowNormalBias;
    this.scene.add(this.sun);
    this.scene.add(this.sun.target);

    this.fill = new THREE.DirectionalLight(lights.fillColor, lights.fillIntensity);
    this.fill.position.set(-18, 12, -10);
    this.scene.add(this.fill);

    this.snow = new Snowfall(this.scene);
    this.setTheme('day');
  }

  /** Swap sky, fog, lights and weather without rebuilding the scene. */
  setTheme(theme: ThemeId): void {
    if (this.theme === theme) return;
    this.theme = theme;
    const snowy = theme === 'snow';

    const sky = snowy ? snowTheme.sky : visualConfig.sky;
    this.scene.background = this.skyTexture(theme, sky);

    const fog = snowy ? snowTheme.fog : visualConfig.fog;
    const fogRef = this.scene.fog as THREE.Fog;
    fogRef.color.setHex(fog.color);
    fogRef.near = fog.near;
    fogRef.far = fog.far;

    const lights = snowy ? snowTheme.lights : visualConfig.lights;
    this.hemi.color.setHex(lights.hemiSky);
    this.hemi.groundColor.setHex(lights.hemiGround);
    this.hemi.intensity = lights.hemiIntensity;
    this.sun.color.setHex(lights.sunColor);
    this.sun.intensity = lights.sunIntensity;
    this.fill.color.setHex(lights.fillColor);
    this.fill.intensity = lights.fillIntensity;

    this.snow.setEnabled(snowy);
  }

  updateWeather(dt: number, x: number, z: number): void {
    this.snow.update(dt, x, z);
  }

  add(object: THREE.Object3D): void {
    this.scene.add(object);
  }

  remove(object: THREE.Object3D): void {
    this.scene.remove(object);
  }

  updateSun(x: number, z: number): void {
    const { sunOffset, sunTargetOffset } = visualConfig.lights;
    this.sun.position.set(x + sunOffset.x, sunOffset.y, z + sunOffset.z);
    this.sun.target.position.set(x + sunTargetOffset.x, 0, z + sunTargetOffset.z);
    this.sun.target.updateMatrixWorld();
  }

  resize(): void {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.resize();
  }

  render(): void {
    this.renderer.renderer.render(this.scene, this.camera);
  }

  dispose(): void {
    this.snow.dispose();
    for (const texture of this.skyTextures.values()) texture.dispose();
    this.skyTextures.clear();
    this.renderer.dispose();
  }

  private skyTexture(theme: ThemeId, sky: SkyConfig): THREE.CanvasTexture {
    const cached = this.skyTextures.get(theme);
    if (cached) return cached;
    const texture = createSkyTexture(sky);
    this.skyTextures.set(theme, texture);
    return texture;
  }
}
