import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiType, FiPlus, FiTrash2, FiImage } from 'react-icons/fi';
import { useProjectStore } from '../../store/useProjectStore';
import { generateId, fileToDataUrl } from '../../utils/helpers';
import type { TextAnimation, TextOverlay, LogoOverlay } from '../../types';
import './TextOverlayPanel.css';

const FONT_OPTIONS = [
  'Inter',
  'Playfair Display',
  'Montserrat',
  'Space Grotesk',
  'DM Serif Display',
  'Syne',
  'Clash Display',
  'Cabinet Grotesk',
];

const ANIMATION_OPTIONS: { value: TextAnimation; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'fadeIn', label: 'Fade In' },
  { value: 'slideUp', label: 'Slide Up' },
  { value: 'slideLeft', label: 'Slide Left' },
  { value: 'slideRight', label: 'Slide Right' },
  { value: 'typewriter', label: 'Typewriter' },
  { value: 'glitch', label: 'Glitch' },
  { value: 'blur', label: 'Blur Reveal' },
  { value: 'scaleIn', label: 'Scale In' },
  { value: 'rotateIn', label: 'Rotate In' },
];

export function TextOverlayPanel() {
  const {
    textOverlays,
    addTextOverlay,
    removeTextOverlay,
    updateTextOverlay,
    logos,
    addLogo,
    removeLogo,
    updateLogo,
    selectedTextId,
    setSelectedTextId,
  } = useProjectStore();

  const [activeTab, setActiveTab] = useState<'text' | 'logo'>('text');

  const handleAddText = () => {
    const overlay: TextOverlay = {
      id: generateId(),
      text: 'Your Text Here',
      fontFamily: 'Inter',
      fontSize: 48,
      fontWeight: 700,
      color: '#ffffff',
      x: 0,
      y: 0,
      rotation: 0,
      opacity: 1,
      animation: 'fadeIn',
    };
    addTextOverlay(overlay);
    setSelectedTextId(overlay.id);
  };

  const handleAddLogo = async () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const dataUrl = await fileToDataUrl(file);
      const logo: LogoOverlay = {
        id: generateId(),
        imageUrl: dataUrl,
        x: 0,
        y: -30,
        scale: 1,
        opacity: 1,
        animation: 'fadeIn',
      };
      addLogo(logo);
    };
    input.click();
  };

  const selectedText = textOverlays.find((t) => t.id === selectedTextId);

  return (
    <div className="text-overlay-panel">
      <div className="panel-tabs">
        <button
          className={`tab ${activeTab === 'text' ? 'tab--active' : ''}`}
          onClick={() => setActiveTab('text')}
        >
          <FiType /> Text
        </button>
        <button
          className={`tab ${activeTab === 'logo' ? 'tab--active' : ''}`}
          onClick={() => setActiveTab('logo')}
        >
          <FiImage /> Logo
        </button>
      </div>

      {activeTab === 'text' && (
        <>
          <button className="add-btn" onClick={handleAddText}>
            <FiPlus /> Add Text
          </button>

          <div className="overlay-list">
            <AnimatePresence>
              {textOverlays.map((overlay) => (
                <motion.div
                  key={overlay.id}
                  className={`overlay-item ${selectedTextId === overlay.id ? 'overlay-item--selected' : ''}`}
                  onClick={() => setSelectedTextId(overlay.id)}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  <span className="overlay-preview">{overlay.text}</span>
                  <button
                    className="icon-btn icon-btn--danger"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeTextOverlay(overlay.id);
                    }}
                  >
                    <FiTrash2 />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {selectedText && (
            <TextProperties
              overlay={selectedText}
              onUpdate={(updates) => updateTextOverlay(selectedText.id, updates)}
            />
          )}
        </>
      )}

      {activeTab === 'logo' && (
        <>
          <button className="add-btn" onClick={handleAddLogo}>
            <FiPlus /> Upload Logo
          </button>

          <div className="overlay-list">
            {logos.map((logo) => (
              <div key={logo.id} className="overlay-item">
                <img src={logo.imageUrl} alt="logo" className="logo-preview" />
                <div className="logo-controls">
                  <div className="prop-row">
                    <label>Scale</label>
                    <input
                      type="range"
                      min={0.1}
                      max={3}
                      step={0.05}
                      value={logo.scale}
                      onChange={(e) => updateLogo(logo.id, { scale: parseFloat(e.target.value) })}
                    />
                  </div>
                  <div className="prop-row">
                    <label>X</label>
                    <input
                      type="range"
                      min={-50}
                      max={50}
                      step={1}
                      value={logo.x}
                      onChange={(e) => updateLogo(logo.id, { x: parseFloat(e.target.value) })}
                    />
                  </div>
                  <div className="prop-row">
                    <label>Y</label>
                    <input
                      type="range"
                      min={-50}
                      max={50}
                      step={1}
                      value={logo.y}
                      onChange={(e) => updateLogo(logo.id, { y: parseFloat(e.target.value) })}
                    />
                  </div>
                </div>
                <button
                  className="icon-btn icon-btn--danger"
                  onClick={() => removeLogo(logo.id)}
                >
                  <FiTrash2 />
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function TextProperties({
  overlay,
  onUpdate,
}: {
  overlay: TextOverlay;
  onUpdate: (updates: Partial<TextOverlay>) => void;
}) {
  return (
    <motion.div
      className="text-properties"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <h4>Text Properties</h4>

      <div className="prop-row">
        <label>Content</label>
        <input
          type="text"
          className="text-input"
          value={overlay.text}
          onChange={(e) => onUpdate({ text: e.target.value })}
        />
      </div>

      <div className="prop-row">
        <label>Font</label>
        <select
          className="select-input"
          value={overlay.fontFamily}
          onChange={(e) => onUpdate({ fontFamily: e.target.value })}
        >
          {FONT_OPTIONS.map((font) => (
            <option key={font} value={font}>
              {font}
            </option>
          ))}
        </select>
      </div>

      <div className="prop-row">
        <label>Size</label>
        <input
          type="range"
          min={12}
          max={120}
          value={overlay.fontSize}
          onChange={(e) => onUpdate({ fontSize: parseInt(e.target.value) })}
        />
        <span>{overlay.fontSize}px</span>
      </div>

      <div className="prop-row">
        <label>Weight</label>
        <input
          type="range"
          min={100}
          max={900}
          step={100}
          value={overlay.fontWeight}
          onChange={(e) => onUpdate({ fontWeight: parseInt(e.target.value) })}
        />
        <span>{overlay.fontWeight}</span>
      </div>

      <div className="prop-row">
        <label>Color</label>
        <input
          type="color"
          value={overlay.color}
          onChange={(e) => onUpdate({ color: e.target.value })}
        />
      </div>

      <div className="prop-row">
        <label>X</label>
        <input
          type="range"
          min={-50}
          max={50}
          step={1}
          value={overlay.x}
          onChange={(e) => onUpdate({ x: parseFloat(e.target.value) })}
        />
      </div>

      <div className="prop-row">
        <label>Y</label>
        <input
          type="range"
          min={-50}
          max={50}
          step={1}
          value={overlay.y}
          onChange={(e) => onUpdate({ y: parseFloat(e.target.value) })}
        />
      </div>

      <div className="prop-row">
        <label>Animation</label>
        <select
          className="select-input"
          value={overlay.animation}
          onChange={(e) => onUpdate({ animation: e.target.value as TextAnimation })}
        >
          {ANIMATION_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </motion.div>
  );
}
