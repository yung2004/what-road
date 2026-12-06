export interface Vec3Config {
  x: number;
  y: number;
  z: number;
}

export interface SkyConfig {
  top: string;
  middle: string;
  lower: string;
  bottom: string;
}

export interface FogConfig {
  color: number;
  near: number;
  far: number;
}

export interface ThemeLights {
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  sunColor: number;
  sunIntensity: number;
  fillColor: number;
  fillIntensity: number;
}

export interface SnowfallConfig {
  count: number;
  areaX: number;
  areaZ: number;
  top: number;
  bottom: number;
  color: number;
  size: number;
  opacity: number;
  speedMin: number;
  speedMax: number;
  drift: number;
}

export interface SnowTheme {
  sky: SkyConfig;
  fog: FogConfig;
  lights: ThemeLights;
  snowfall: SnowfallConfig;
}

/** Presentation-only configuration: camera, lights, colors, particles. */
export interface VisualConfig {
  renderer: {
    pixelRatio: number;
    pixelRatioSmall: number;
    exposure: number;
    shadowMapSize: number;
    shadowMapSizeSmall: number;
  };
  camera: {
    fov: number;
    near: number;
    far: number;
    menuPos: Vec3Config;
    menuLook: Vec3Config;
    followOffset: Vec3Config;
    followLookOffset: Vec3Config;
    menuDamp: number;
    followDamp: number;
    shakeDecay: number;
  };
  sky: SkyConfig;
  fog: FogConfig;
  lights: {
    hemiSky: number;
    hemiGround: number;
    hemiIntensity: number;
    sunColor: number;
    sunIntensity: number;
    fillColor: number;
    fillIntensity: number;
    sunOffset: Vec3Config;
    sunTargetOffset: Vec3Config;
    shadowBounds: number;
    shadowNear: number;
    shadowFar: number;
    shadowBias: number;
    shadowNormalBias: number;
  };
  particles: {
    max: number;
    size: number;
  };
}

export const visualConfig: VisualConfig = {
  renderer: {
    pixelRatio: 2,
    pixelRatioSmall: 1.6,
    exposure: 1.05,
    shadowMapSize: 2048,
    shadowMapSizeSmall: 1024,
  },
  camera: {
    fov: 42,
    near: 0.1,
    far: 240,
    menuPos: { x: 0, y: 3.35, z: 6.8 },
    menuLook: { x: 0, y: 0.95, z: 0 },
    followOffset: { x: 5.5, y: 12.5, z: 13.0 },
    followLookOffset: { x: 0.5, y: 0.9, z: -5.5 },
    menuDamp: 4.5,
    followDamp: 5.5,
    shakeDecay: 1.8,
  },
  sky: {
    top: '#4fa7e8',
    middle: '#86c9f5',
    lower: '#c8e9fb',
    bottom: '#eaf8ff',
  },
  fog: {
    color: 0xd8efff,
    near: 36,
    far: 82,
  },
  lights: {
    hemiSky: 0xcdeeff,
    hemiGround: 0x4b7a33,
    hemiIntensity: 1.2,
    sunColor: 0xfff1cf,
    sunIntensity: 2.5,
    fillColor: 0xbfe4ff,
    fillIntensity: 0.45,
    sunOffset: { x: 16, y: 30, z: 14 },
    sunTargetOffset: { x: 0, y: 0, z: -4 },
    shadowBounds: 32,
    shadowNear: 1,
    shadowFar: 100,
    shadowBias: -0.0006,
    shadowNormalBias: 0.04,
  },
  particles: {
    max: 240,
    size: 0.16,
  },
};

/** Cold, overcast palette used for snow-themed runs (polar bear). */
export const snowTheme: SnowTheme = {
  sky: {
    top: '#7d93ad',
    middle: '#a9bccd',
    lower: '#d7e3ec',
    bottom: '#eef4f8',
  },
  fog: {
    color: 0xdbe6ef,
    near: 24,
    far: 68,
  },
  lights: {
    hemiSky: 0xdfefff,
    hemiGround: 0xdfe7ee,
    hemiIntensity: 1.4,
    sunColor: 0xfff4e0,
    sunIntensity: 1.9,
    fillColor: 0xdcecff,
    fillIntensity: 0.6,
  },
  snowfall: {
    count: 700,
    areaX: 34,
    areaZ: 40,
    top: 16,
    bottom: 0.16,
    color: 0xd6e8fa,
    size: 0.52,
    opacity: 0.95,
    speedMin: 1.4,
    speedMax: 2.8,
    drift: 0.45,
  },
};
