import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiDownload, FiFilm, FiCheck, FiLoader } from 'react-icons/fi';
import { useProjectStore } from '../../store/useProjectStore';
import './ExportPanel.css';

export function ExportPanel() {
  const {
    exportSettings,
    setExportSettings,
    isExporting,
    setExporting,
    exportProgress,
    setExportProgress,
    canvasWidth,
    canvasHeight,
    duration,
  } = useProjectStore();

  const [showPanel, setShowPanel] = useState(false);
  const [exportComplete, setExportComplete] = useState(false);

  const handleExport = useCallback(async () => {
    setExporting(true);
    setExportProgress(0);
    setExportComplete(false);

    try {
      // Get the canvas element from Three.js
      const canvas = document.querySelector('.parallax-canvas-wrapper canvas') as HTMLCanvasElement;
      if (!canvas) {
        throw new Error('Canvas not found');
      }

      // Use MediaRecorder for browser-native recording
      const stream = canvas.captureStream(exportSettings.fps);
      const chunks: Blob[] = [];

      const mimeType = exportSettings.format === 'mp4'
        ? 'video/webm;codecs=vp9' // Browser records as webm, we'll label it appropriately
        : 'video/webm;codecs=vp9';

      const recorder = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond: getQualityBitrate(exportSettings.quality),
      });

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      const recordingPromise = new Promise<void>((resolve) => {
        recorder.onstop = () => resolve();
      });

      // Start recording
      recorder.start(100);

      // Simulate progress and play animation
      const store = useProjectStore.getState();
      store.setCurrentTime(0);
      store.setPlaying(true);

      const startTime = Date.now();
      const durationMs = duration * 1000;

      const progressInterval = setInterval(() => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / durationMs, 1);
        setExportProgress(progress * 100);

        if (progress >= 1) {
          clearInterval(progressInterval);
          store.setPlaying(false);
          recorder.stop();
        }
      }, 100);

      await recordingPromise;

      // Create downloadable file
      const blob = new Blob(chunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `interior-animation-${Date.now()}.${exportSettings.format === 'mp4' ? 'webm' : 'webm'}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setExportProgress(100);
      setExportComplete(true);
    } catch (err) {
      console.error('Export failed:', err);
      alert('Export failed. Please try again.');
    } finally {
      setExporting(false);
    }
  }, [exportSettings, duration, setExporting, setExportProgress]);

  return (
    <div className="export-wrapper">
      <motion.button
        className="export-trigger"
        onClick={() => setShowPanel(!showPanel)}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <FiFilm />
        Export Video
      </motion.button>

      <AnimatePresence>
        {showPanel && (
          <motion.div
            className="export-panel"
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
          >
            <h3>Export Settings</h3>

            <div className="export-row">
              <label>Resolution</label>
              <select
                value={`${exportSettings.width}x${exportSettings.height}`}
                onChange={(e) => {
                  const [w, h] = e.target.value.split('x').map(Number);
                  setExportSettings({ width: w, height: h });
                }}
              >
                <option value={`${canvasWidth}x${canvasHeight}`}>
                  Project ({canvasWidth}x{canvasHeight})
                </option>
                <option value="1920x1080">1080p (1920x1080)</option>
                <option value="3840x2160">4K (3840x2160)</option>
                <option value="1080x1920">Vertical (1080x1920)</option>
                <option value="1080x1080">Square (1080x1080)</option>
              </select>
            </div>

            <div className="export-row">
              <label>FPS</label>
              <select
                value={exportSettings.fps}
                onChange={(e) => setExportSettings({ fps: parseInt(e.target.value) })}
              >
                <option value={24}>24 fps (Cinematic)</option>
                <option value={30}>30 fps (Standard)</option>
                <option value={60}>60 fps (Smooth)</option>
              </select>
            </div>

            <div className="export-row">
              <label>Quality</label>
              <div className="quality-pills">
                {(['low', 'medium', 'high', 'ultra'] as const).map((q) => (
                  <button
                    key={q}
                    className={`quality-pill ${exportSettings.quality === q ? 'quality-pill--active' : ''}`}
                    onClick={() => setExportSettings({ quality: q })}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <div className="export-row">
              <label>Format</label>
              <div className="quality-pills">
                <button
                  className={`quality-pill ${exportSettings.format === 'mp4' ? 'quality-pill--active' : ''}`}
                  onClick={() => setExportSettings({ format: 'mp4' })}
                >
                  MP4 / WebM
                </button>
                <button
                  className={`quality-pill ${exportSettings.format === 'webm' ? 'quality-pill--active' : ''}`}
                  onClick={() => setExportSettings({ format: 'webm' })}
                >
                  WebM
                </button>
              </div>
            </div>

            <div className="export-info">
              <span>Duration: {duration}s</span>
              <span>~{Math.ceil(getQualityBitrate(exportSettings.quality) / 1000000 * duration / 8)}MB</span>
            </div>

            {isExporting ? (
              <div className="export-progress-container">
                <div className="export-progress-bar">
                  <motion.div
                    className="export-progress-fill"
                    style={{ width: `${exportProgress}%` }}
                    transition={{ duration: 0.1 }}
                  />
                </div>
                <span className="export-progress-text">
                  <FiLoader className="spin" />
                  Rendering... {Math.round(exportProgress)}%
                </span>
              </div>
            ) : exportComplete ? (
              <motion.div
                className="export-complete"
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
              >
                <FiCheck /> Export Complete!
              </motion.div>
            ) : (
              <motion.button
                className="export-btn"
                onClick={handleExport}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <FiDownload />
                Export Animation
              </motion.button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function getQualityBitrate(quality: string): number {
  switch (quality) {
    case 'low': return 2_000_000;
    case 'medium': return 5_000_000;
    case 'high': return 10_000_000;
    case 'ultra': return 20_000_000;
    default: return 5_000_000;
  }
}
