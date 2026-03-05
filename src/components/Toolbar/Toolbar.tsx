import { motion } from 'framer-motion';
import { FiPlay, FiPause, FiSquare, FiSettings, FiMonitor } from 'react-icons/fi';
import { useProjectStore } from '../../store/useProjectStore';
import { ANIMATION_PRESETS } from '../../utils/presets';
import type { ParallaxMode } from '../../types';
import './Toolbar.css';

const PARALLAX_MODES: { value: ParallaxMode; label: string; icon: string }[] = [
  { value: 'dolly', label: 'Dolly', icon: '🎬' },
  { value: 'zoom', label: 'Zoom', icon: '🔍' },
  { value: 'horizontal', label: 'Pan', icon: '↔️' },
  { value: 'vertical', label: 'Tilt', icon: '↕️' },
  { value: 'circular', label: 'Orbit', icon: '🔄' },
];

const CANVAS_SIZES = [
  { label: '1920x1080', w: 1920, h: 1080 },
  { label: '1080x1920', w: 1080, h: 1920 },
  { label: '1080x1080', w: 1080, h: 1080 },
  { label: '3840x2160', w: 3840, h: 2160 },
];

export function Toolbar() {
  const {
    isPlaying,
    setPlaying,
    setCurrentTime,
    activePreset,
    setPreset,
    parallaxMode,
    setParallaxMode,
    duration,
    setDuration,
    canvasWidth,
    canvasHeight,
    setCanvasSize,
    backgroundColor,
    setBackgroundColor,
  } = useProjectStore();

  return (
    <div className="toolbar">
      <div className="toolbar-section">
        <div className="toolbar-group">
          <motion.button
            className="control-btn control-btn--primary"
            onClick={() => setPlaying(!isPlaying)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {isPlaying ? <FiPause /> : <FiPlay />}
          </motion.button>
          <motion.button
            className="control-btn"
            onClick={() => {
              setPlaying(false);
              setCurrentTime(0);
            }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <FiSquare />
          </motion.button>
        </div>

        <div className="toolbar-divider" />

        <div className="toolbar-group">
          <label className="toolbar-label">Mode</label>
          <div className="mode-pills">
            {PARALLAX_MODES.map((mode) => (
              <button
                key={mode.value}
                className={`mode-pill ${parallaxMode === mode.value ? 'mode-pill--active' : ''}`}
                onClick={() => setParallaxMode(mode.value)}
                title={mode.label}
              >
                <span className="mode-icon">{mode.icon}</span>
                <span className="mode-label">{mode.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="toolbar-divider" />

        <div className="toolbar-group">
          <label className="toolbar-label">Preset</label>
          <select
            className="toolbar-select"
            value={activePreset.id}
            onChange={(e) => {
              const preset = ANIMATION_PRESETS.find((p) => p.id === e.target.value);
              if (preset) {
                setPreset(preset);
                setParallaxMode(preset.parallaxMode);
              }
            }}
          >
            {ANIMATION_PRESETS.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="toolbar-section">
        <div className="toolbar-group">
          <label className="toolbar-label">Duration</label>
          <input
            type="range"
            min={1}
            max={30}
            step={0.5}
            value={duration}
            onChange={(e) => setDuration(parseFloat(e.target.value))}
            className="toolbar-range"
          />
          <span className="toolbar-value">{duration}s</span>
        </div>

        <div className="toolbar-divider" />

        <div className="toolbar-group">
          <FiMonitor size={14} />
          <select
            className="toolbar-select"
            value={`${canvasWidth}x${canvasHeight}`}
            onChange={(e) => {
              const size = CANVAS_SIZES.find(
                (s) => `${s.w}x${s.h}` === e.target.value
              );
              if (size) setCanvasSize(size.w, size.h);
            }}
          >
            {CANVAS_SIZES.map((size) => (
              <option key={size.label} value={size.label}>
                {size.label}
              </option>
            ))}
          </select>
        </div>

        <div className="toolbar-group">
          <FiSettings size={14} />
          <input
            type="color"
            value={backgroundColor}
            onChange={(e) => setBackgroundColor(e.target.value)}
            className="toolbar-color"
            title="Background color"
          />
        </div>
      </div>
    </div>
  );
}
