import { useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useProjectStore } from '../../store/useProjectStore';
import { formatTime } from '../../utils/helpers';
import './Timeline.css';

export function Timeline() {
  const {
    currentTime,
    setCurrentTime,
    duration,
    isPlaying,
    layers,
    textOverlays,
  } = useProjectStore();
  const trackRef = useRef<HTMLDivElement>(null);

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  const handleTrackClick = useCallback(
    (e: React.MouseEvent) => {
      if (!trackRef.current) return;
      const rect = trackRef.current.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      setCurrentTime(x * duration);
    },
    [duration, setCurrentTime]
  );

  const handleScrub = useCallback(
    (e: React.MouseEvent) => {
      if (e.buttons !== 1 || !trackRef.current) return;
      const rect = trackRef.current.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      setCurrentTime(x * duration);
    },
    [duration, setCurrentTime]
  );

  return (
    <div className="timeline">
      <div className="timeline-header">
        <div className="time-display">
          <span className="current-time">{formatTime(currentTime)}</span>
          <span className="time-separator">/</span>
          <span className="total-time">{formatTime(duration)}</span>
        </div>
      </div>

      <div
        className="timeline-track"
        ref={trackRef}
        onClick={handleTrackClick}
        onMouseMove={handleScrub}
      >
        {/* Time markers */}
        <div className="time-markers">
          {Array.from({ length: Math.ceil(duration) + 1 }, (_, i) => (
            <div
              key={i}
              className="time-marker"
              style={{ left: `${(i / duration) * 100}%` }}
            >
              <span>{i}s</span>
            </div>
          ))}
        </div>

        {/* Layer tracks */}
        <div className="layer-tracks">
          {layers.map((layer) => (
            <div key={layer.id} className="track-row">
              <div className="track-label">{layer.name}</div>
              <div className="track-bar">
                <div className="track-clip" style={{ width: '100%' }} />
              </div>
            </div>
          ))}
          {textOverlays.map((overlay) => (
            <div key={overlay.id} className="track-row track-row--text">
              <div className="track-label">T: {overlay.text.slice(0, 12)}</div>
              <div className="track-bar">
                <div className="track-clip track-clip--text" style={{ width: '100%' }} />
              </div>
            </div>
          ))}
        </div>

        {/* Progress */}
        <div className="timeline-progress" style={{ width: `${progress}%` }} />

        {/* Playhead */}
        <motion.div
          className="playhead"
          style={{ left: `${progress}%` }}
          animate={{ left: `${progress}%` }}
          transition={{ duration: isPlaying ? 0.05 : 0 }}
        >
          <div className="playhead-marker" />
          <div className="playhead-line" />
        </motion.div>
      </div>
    </div>
  );
}
