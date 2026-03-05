import { create } from 'zustand';
import type {
  Layer,
  TextOverlay,
  LogoOverlay,
  AnimationPreset,
  ParallaxMode,
  ExportSettings,
} from '../types';

interface ProjectStore {
  // Layers
  layers: Layer[];
  addLayer: (layer: Layer) => void;
  removeLayer: (id: string) => void;
  updateLayer: (id: string, updates: Partial<Layer>) => void;
  reorderLayers: (layers: Layer[]) => void;

  // Text overlays
  textOverlays: TextOverlay[];
  addTextOverlay: (overlay: TextOverlay) => void;
  removeTextOverlay: (id: string) => void;
  updateTextOverlay: (id: string, updates: Partial<TextOverlay>) => void;

  // Logos
  logos: LogoOverlay[];
  addLogo: (logo: LogoOverlay) => void;
  removeLogo: (id: string) => void;
  updateLogo: (id: string, updates: Partial<LogoOverlay>) => void;

  // Animation
  activePreset: AnimationPreset;
  setPreset: (preset: AnimationPreset) => void;
  parallaxMode: ParallaxMode;
  setParallaxMode: (mode: ParallaxMode) => void;

  // Playback
  isPlaying: boolean;
  setPlaying: (playing: boolean) => void;
  currentTime: number;
  setCurrentTime: (time: number) => void;
  duration: number;
  setDuration: (duration: number) => void;

  // Canvas
  canvasWidth: number;
  canvasHeight: number;
  setCanvasSize: (width: number, height: number) => void;
  backgroundColor: string;
  setBackgroundColor: (color: string) => void;

  // Export
  exportSettings: ExportSettings;
  setExportSettings: (settings: Partial<ExportSettings>) => void;
  isExporting: boolean;
  setExporting: (exporting: boolean) => void;
  exportProgress: number;
  setExportProgress: (progress: number) => void;

  // Selected
  selectedLayerId: string | null;
  setSelectedLayerId: (id: string | null) => void;
  selectedTextId: string | null;
  setSelectedTextId: (id: string | null) => void;
}

const defaultPreset: AnimationPreset = {
  id: 'smooth-dolly',
  name: 'Smooth Dolly',
  parallaxMode: 'dolly',
  intensity: 0.5,
  duration: 5,
  easing: 'power2.inOut',
  depthMultiplier: 1.5,
  cameraPath: 'ease',
};

export const useProjectStore = create<ProjectStore>((set) => ({
  // Layers
  layers: [],
  addLayer: (layer) => set((s) => ({ layers: [...s.layers, layer] })),
  removeLayer: (id) => set((s) => ({ layers: s.layers.filter((l) => l.id !== id) })),
  updateLayer: (id, updates) =>
    set((s) => ({
      layers: s.layers.map((l) => (l.id === id ? { ...l, ...updates } : l)),
    })),
  reorderLayers: (layers) => set({ layers }),

  // Text overlays
  textOverlays: [],
  addTextOverlay: (overlay) =>
    set((s) => ({ textOverlays: [...s.textOverlays, overlay] })),
  removeTextOverlay: (id) =>
    set((s) => ({ textOverlays: s.textOverlays.filter((t) => t.id !== id) })),
  updateTextOverlay: (id, updates) =>
    set((s) => ({
      textOverlays: s.textOverlays.map((t) =>
        t.id === id ? { ...t, ...updates } : t
      ),
    })),

  // Logos
  logos: [],
  addLogo: (logo) => set((s) => ({ logos: [...s.logos, logo] })),
  removeLogo: (id) => set((s) => ({ logos: s.logos.filter((l) => l.id !== id) })),
  updateLogo: (id, updates) =>
    set((s) => ({
      logos: s.logos.map((l) => (l.id === id ? { ...l, ...updates } : l)),
    })),

  // Animation
  activePreset: defaultPreset,
  setPreset: (preset) => set({ activePreset: preset }),
  parallaxMode: 'dolly',
  setParallaxMode: (mode) => set({ parallaxMode: mode }),

  // Playback
  isPlaying: false,
  setPlaying: (playing) => set({ isPlaying: playing }),
  currentTime: 0,
  setCurrentTime: (time) => set({ currentTime: time }),
  duration: 5,
  setDuration: (duration) => set({ duration }),

  // Canvas
  canvasWidth: 1920,
  canvasHeight: 1080,
  setCanvasSize: (width, height) => set({ canvasWidth: width, canvasHeight: height }),
  backgroundColor: '#0a0a0a',
  setBackgroundColor: (color) => set({ backgroundColor: color }),

  // Export
  exportSettings: {
    width: 1920,
    height: 1080,
    fps: 30,
    quality: 'high',
    format: 'mp4',
  },
  setExportSettings: (settings) =>
    set((s) => ({ exportSettings: { ...s.exportSettings, ...settings } })),
  isExporting: false,
  setExporting: (exporting) => set({ isExporting: exporting }),
  exportProgress: 0,
  setExportProgress: (progress) => set({ exportProgress: progress }),

  // Selected
  selectedLayerId: null,
  setSelectedLayerId: (id) => set({ selectedLayerId: id }),
  selectedTextId: null,
  setSelectedTextId: (id) => set({ selectedTextId: id }),
}));
