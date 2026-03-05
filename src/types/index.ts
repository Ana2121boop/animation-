export interface Layer {
  id: string;
  name: string;
  imageUrl: string;
  depth: number; // 0 = background, 1 = foreground
  opacity: number;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  visible: boolean;
  order: number;
}

export interface TextOverlay {
  id: string;
  text: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  color: string;
  x: number;
  y: number;
  rotation: number;
  opacity: number;
  animation: TextAnimation;
}

export interface LogoOverlay {
  id: string;
  imageUrl: string;
  x: number;
  y: number;
  scale: number;
  opacity: number;
  animation: TextAnimation;
}

export type TextAnimation =
  | 'none'
  | 'fadeIn'
  | 'slideUp'
  | 'slideLeft'
  | 'slideRight'
  | 'typewriter'
  | 'glitch'
  | 'blur'
  | 'scaleIn'
  | 'rotateIn';

export type ParallaxMode = 'horizontal' | 'vertical' | 'circular' | 'zoom' | 'dolly';

export type ButtonStyle =
  | 'glow'
  | 'liquid'
  | 'morph'
  | 'magnetic'
  | 'neon'
  | 'glassmorphism'
  | 'aurora'
  | 'cyber';

export interface AnimationPreset {
  id: string;
  name: string;
  parallaxMode: ParallaxMode;
  intensity: number;
  duration: number;
  easing: string;
  depthMultiplier: number;
  cameraPath: 'linear' | 'ease' | 'spring' | 'bounce';
}

export interface ProjectState {
  layers: Layer[];
  textOverlays: TextOverlay[];
  logos: LogoOverlay[];
  activePreset: AnimationPreset;
  canvasWidth: number;
  canvasHeight: number;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  fps: number;
  backgroundColor: string;
}

export interface ExportSettings {
  width: number;
  height: number;
  fps: number;
  quality: 'low' | 'medium' | 'high' | 'ultra';
  format: 'mp4' | 'webm';
}
