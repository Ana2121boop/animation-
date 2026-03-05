import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiLayers, FiType, FiZap, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { LayerPanel } from './components/LayerPanel/LayerPanel';
import { ParallaxCanvas } from './components/Canvas/ParallaxCanvas';
import { TextOverlayPanel } from './components/TextOverlay/TextOverlayPanel';
import { Toolbar } from './components/Toolbar/Toolbar';
import { Timeline } from './components/Timeline/Timeline';
import { ButtonShowcase } from './components/AnimatedButtons/AnimatedButtons';
import { ExportPanel } from './components/Export/ExportPanel';
import './App.css';

type SidebarTab = 'layers' | 'text' | 'buttons';

function App() {
  const [activeTab, setActiveTab] = useState<SidebarTab>('layers');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="app-logo">
          <div className="logo-icon">
            <span className="logo-gradient">M</span>
          </div>
          <div>
            <h1>MotionCraft</h1>
            <span className="app-subtitle">Interior Animation Studio</span>
          </div>
        </div>
        <Toolbar />
        <div className="header-actions">
          <ExportPanel />
        </div>
      </header>

      {/* Main Content */}
      <div className="app-body">
        {/* Sidebar */}
        <AnimatePresence mode="wait">
          {sidebarOpen && (
            <motion.aside
              className="sidebar"
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 320, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="sidebar-tabs">
                <button
                  className={`sidebar-tab ${activeTab === 'layers' ? 'sidebar-tab--active' : ''}`}
                  onClick={() => setActiveTab('layers')}
                >
                  <FiLayers />
                  <span>Layers</span>
                </button>
                <button
                  className={`sidebar-tab ${activeTab === 'text' ? 'sidebar-tab--active' : ''}`}
                  onClick={() => setActiveTab('text')}
                >
                  <FiType />
                  <span>Text & Logo</span>
                </button>
                <button
                  className={`sidebar-tab ${activeTab === 'buttons' ? 'sidebar-tab--active' : ''}`}
                  onClick={() => setActiveTab('buttons')}
                >
                  <FiZap />
                  <span>Buttons</span>
                </button>
              </div>

              <div className="sidebar-content">
                {activeTab === 'layers' && <LayerPanel />}
                {activeTab === 'text' && <TextOverlayPanel />}
                {activeTab === 'buttons' && <ButtonShowcase />}
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Sidebar Toggle */}
        <button
          className="sidebar-toggle"
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          {sidebarOpen ? <FiChevronLeft /> : <FiChevronRight />}
        </button>

        {/* Canvas */}
        <main className="canvas-area">
          <ParallaxCanvas />
        </main>
      </div>

      {/* Timeline */}
      <Timeline />
    </div>
  );
}

export default App;
