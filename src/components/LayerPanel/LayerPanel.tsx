import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { FiUpload, FiTrash2, FiEye, FiEyeOff, FiLayers } from 'react-icons/fi';
import { useProjectStore } from '../../store/useProjectStore';
import { generateId, fileToDataUrl } from '../../utils/helpers';
import type { Layer } from '../../types';
import './LayerPanel.css';

export function LayerPanel() {
  const { layers, addLayer, removeLayer, updateLayer, selectedLayerId, setSelectedLayerId } =
    useProjectStore();

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      for (let i = 0; i < acceptedFiles.length; i++) {
        const file = acceptedFiles[i];
        const dataUrl = await fileToDataUrl(file);
        const layer: Layer = {
          id: generateId(),
          name: file.name.replace(/\.[^/.]+$/, ''),
          imageUrl: dataUrl,
          depth: (i + layers.length) / Math.max(acceptedFiles.length + layers.length - 1, 1),
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          rotation: 0,
          visible: true,
          order: layers.length + i,
        };
        addLayer(layer);
      }
    },
    [addLayer, layers.length]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.webp'] },
    multiple: true,
  });

  return (
    <div className="layer-panel">
      <div className="panel-header">
        <FiLayers />
        <h3>Layers</h3>
        <span className="layer-count">{layers.length}</span>
      </div>

      <div
        {...getRootProps()}
        className={`dropzone ${isDragActive ? 'dropzone--active' : ''}`}
      >
        <input {...getInputProps()} />
        <FiUpload size={24} />
        <p>Drop transparent PNGs here</p>
        <span>or click to browse</span>
      </div>

      <div className="layer-list">
        <AnimatePresence>
          {[...layers]
            .sort((a, b) => b.order - a.order)
            .map((layer) => (
              <motion.div
                key={layer.id}
                className={`layer-item ${selectedLayerId === layer.id ? 'layer-item--selected' : ''}`}
                onClick={() => setSelectedLayerId(layer.id)}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                layout
              >
                <div className="layer-thumb">
                  <img src={layer.imageUrl} alt={layer.name} />
                </div>
                <div className="layer-info">
                  <span className="layer-name">{layer.name}</span>
                  <span className="layer-depth">
                    Depth: {(layer.depth * 100).toFixed(0)}%
                  </span>
                </div>
                <div className="layer-actions">
                  <button
                    className="icon-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      updateLayer(layer.id, { visible: !layer.visible });
                    }}
                  >
                    {layer.visible ? <FiEye /> : <FiEyeOff />}
                  </button>
                  <button
                    className="icon-btn icon-btn--danger"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeLayer(layer.id);
                    }}
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </motion.div>
            ))}
        </AnimatePresence>
      </div>

      {selectedLayerId && (
        <LayerProperties
          layer={layers.find((l) => l.id === selectedLayerId)!}
          onUpdate={(updates) => updateLayer(selectedLayerId, updates)}
        />
      )}
    </div>
  );
}

function LayerProperties({
  layer,
  onUpdate,
}: {
  layer: Layer;
  onUpdate: (updates: Partial<Layer>) => void;
}) {
  if (!layer) return null;

  return (
    <motion.div
      className="layer-properties"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <h4>Layer Properties</h4>
      <div className="prop-row">
        <label>Depth</label>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={layer.depth}
          onChange={(e) => onUpdate({ depth: parseFloat(e.target.value) })}
        />
        <span>{(layer.depth * 100).toFixed(0)}%</span>
      </div>
      <div className="prop-row">
        <label>Opacity</label>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={layer.opacity}
          onChange={(e) => onUpdate({ opacity: parseFloat(e.target.value) })}
        />
        <span>{(layer.opacity * 100).toFixed(0)}%</span>
      </div>
      <div className="prop-row">
        <label>Scale</label>
        <input
          type="range"
          min={0.1}
          max={3}
          step={0.01}
          value={layer.scale}
          onChange={(e) => onUpdate({ scale: parseFloat(e.target.value) })}
        />
        <span>{layer.scale.toFixed(2)}x</span>
      </div>
      <div className="prop-row">
        <label>X</label>
        <input
          type="range"
          min={-500}
          max={500}
          step={1}
          value={layer.x}
          onChange={(e) => onUpdate({ x: parseFloat(e.target.value) })}
        />
        <span>{layer.x}px</span>
      </div>
      <div className="prop-row">
        <label>Y</label>
        <input
          type="range"
          min={-500}
          max={500}
          step={1}
          value={layer.y}
          onChange={(e) => onUpdate({ y: parseFloat(e.target.value) })}
        />
        <span>{layer.y}px</span>
      </div>
    </motion.div>
  );
}
