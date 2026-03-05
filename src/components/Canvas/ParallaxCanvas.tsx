import { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useProjectStore } from '../../store/useProjectStore';
import type { Layer } from '../../types';
import './ParallaxCanvas.css';

function ParallaxLayer({ layer, time, intensity, depthMultiplier, mode }: {
  layer: Layer;
  time: number;
  intensity: number;
  depthMultiplier: number;
  mode: string;
}) {
  const meshRef = useRef<THREE.Mesh>(null);

  const texture = useMemo(() => {
    const tex = new THREE.TextureLoader().load(layer.imageUrl);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
  }, [layer.imageUrl]);

  useFrame(() => {
    if (!meshRef.current || !layer.visible) return;
    const mesh = meshRef.current;
    const depth = layer.depth * depthMultiplier;
    const t = time;

    switch (mode) {
      case 'horizontal':
        mesh.position.x = layer.x / 100 + Math.sin(t * 0.5) * intensity * depth * 2;
        mesh.position.y = layer.y / 100;
        break;
      case 'vertical':
        mesh.position.x = layer.x / 100;
        mesh.position.y = layer.y / 100 + Math.sin(t * 0.5) * intensity * depth * 2;
        break;
      case 'circular':
        mesh.position.x = layer.x / 100 + Math.sin(t * 0.3) * intensity * depth;
        mesh.position.y = layer.y / 100 + Math.cos(t * 0.3) * intensity * depth * 0.5;
        break;
      case 'zoom':
        mesh.position.x = layer.x / 100;
        mesh.position.y = layer.y / 100;
        mesh.scale.setScalar(layer.scale * (1 + Math.sin(t * 0.4) * intensity * depth * 0.3));
        break;
      case 'dolly':
      default:
        mesh.position.x = layer.x / 100 + Math.sin(t * 0.2) * intensity * depth * 0.5;
        mesh.position.y = layer.y / 100 + Math.cos(t * 0.15) * intensity * depth * 0.3;
        mesh.position.z = -depth * 2 + Math.sin(t * 0.25) * intensity * depth;
        break;
    }

    (mesh.material as THREE.MeshBasicMaterial).opacity = layer.opacity;
  });

  if (!layer.visible) return null;

  return (
    <mesh ref={meshRef} position={[layer.x / 100, layer.y / 100, -layer.depth * depthMultiplier * 2]}>
      <planeGeometry args={[layer.scale * 4, layer.scale * 3]} />
      <meshBasicMaterial
        map={texture}
        transparent
        opacity={layer.opacity}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function CameraController({ time, intensity, mode }: {
  time: number;
  intensity: number;
  mode: string;
}) {
  const { camera } = useThree();

  useFrame(() => {
    const t = time;
    switch (mode) {
      case 'dolly':
        camera.position.z = 5 - Math.sin(t * 0.25) * intensity * 2;
        camera.position.x = Math.sin(t * 0.15) * intensity * 0.3;
        break;
      case 'zoom':
        camera.position.z = 5 - Math.sin(t * 0.4) * intensity * 1.5;
        break;
      case 'horizontal':
        camera.position.x = Math.sin(t * 0.5) * intensity * 0.5;
        camera.position.z = 5;
        break;
      case 'vertical':
        camera.position.y = Math.sin(t * 0.5) * intensity * 0.5;
        camera.position.z = 5;
        break;
      case 'circular':
        camera.position.x = Math.sin(t * 0.3) * intensity * 0.3;
        camera.position.y = Math.cos(t * 0.3) * intensity * 0.2;
        camera.position.z = 5;
        break;
    }
    camera.lookAt(0, 0, 0);
  });

  return null;
}

function Scene() {
  const { layers, activePreset, parallaxMode, isPlaying, currentTime, setCurrentTime, duration } =
    useProjectStore();
  const timeRef = useRef(currentTime);

  useEffect(() => {
    timeRef.current = currentTime;
  }, [currentTime]);

  useFrame((_, delta) => {
    if (isPlaying) {
      timeRef.current += delta;
      if (timeRef.current > duration) {
        timeRef.current = 0;
      }
      setCurrentTime(timeRef.current);
    }
  });

  return (
    <>
      <ambientLight intensity={1} />
      <CameraController
        time={timeRef.current}
        intensity={activePreset.intensity}
        mode={parallaxMode}
      />
      {layers
        .sort((a, b) => a.order - b.order)
        .map((layer) => (
          <ParallaxLayer
            key={layer.id}
            layer={layer}
            time={timeRef.current}
            intensity={activePreset.intensity}
            depthMultiplier={activePreset.depthMultiplier}
            mode={parallaxMode}
          />
        ))}
    </>
  );
}

export function ParallaxCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const backgroundColor = useProjectStore((s) => s.backgroundColor);

  return (
    <div className="parallax-canvas-wrapper">
      <Canvas
        ref={canvasRef}
        camera={{ position: [0, 0, 5], fov: 50 }}
        gl={{
          preserveDrawingBuffer: true,
          antialias: true,
          alpha: true,
        }}
        style={{ background: backgroundColor }}
      >
        <Scene />
      </Canvas>
      <div className="canvas-overlay">
        <TextOverlayRenderer />
      </div>
    </div>
  );
}

function TextOverlayRenderer() {
  const { textOverlays, logos, isPlaying, currentTime, duration } = useProjectStore();
  const progress = duration > 0 ? currentTime / duration : 0;

  return (
    <>
      {textOverlays.map((overlay) => {
        const animStyle = getTextAnimationStyle(overlay.animation, progress, isPlaying);
        return (
          <div
            key={overlay.id}
            className="text-overlay-item"
            style={{
              position: 'absolute',
              left: `${50 + overlay.x}%`,
              top: `${50 + overlay.y}%`,
              transform: `translate(-50%, -50%) rotate(${overlay.rotation}deg)`,
              fontFamily: overlay.fontFamily,
              fontSize: overlay.fontSize,
              fontWeight: overlay.fontWeight,
              color: overlay.color,
              opacity: overlay.opacity,
              whiteSpace: 'nowrap',
              ...animStyle,
            }}
          >
            {overlay.text}
          </div>
        );
      })}
      {logos.map((logo) => (
        <div
          key={logo.id}
          className="logo-overlay-item"
          style={{
            position: 'absolute',
            left: `${50 + logo.x}%`,
            top: `${50 + logo.y}%`,
            transform: `translate(-50%, -50%) scale(${logo.scale})`,
            opacity: logo.opacity,
          }}
        >
          <img src={logo.imageUrl} alt="logo" style={{ maxWidth: 200, maxHeight: 100 }} />
        </div>
      ))}
    </>
  );
}

function getTextAnimationStyle(
  animation: string,
  progress: number,
  isPlaying: boolean
): React.CSSProperties {
  if (!isPlaying) return {};
  const p = Math.min(progress * 3, 1); // animate in first third

  switch (animation) {
    case 'fadeIn':
      return { opacity: p };
    case 'slideUp':
      return { opacity: p, transform: `translateY(${(1 - p) * 40}px)` };
    case 'slideLeft':
      return { opacity: p, transform: `translateX(${(1 - p) * 60}px)` };
    case 'slideRight':
      return { opacity: p, transform: `translateX(${-(1 - p) * 60}px)` };
    case 'scaleIn':
      return { opacity: p, transform: `scale(${0.5 + p * 0.5})` };
    case 'blur':
      return { opacity: p, filter: `blur(${(1 - p) * 10}px)` };
    case 'glitch':
      return {
        opacity: p,
        textShadow: isPlaying
          ? `${Math.sin(progress * 50) * 3}px 0 #ff006e, ${Math.sin(progress * 50 + 2) * 3}px 0 #00f5ff`
          : 'none',
      };
    case 'rotateIn':
      return { opacity: p, transform: `rotate(${(1 - p) * 15}deg) scale(${0.8 + p * 0.2})` };
    default:
      return {};
  }
}
