import { motion } from 'framer-motion';
import type { ButtonStyle } from '../../types';
import './AnimatedButtons.css';

interface AnimatedButtonProps {
  label: string;
  style: ButtonStyle;
  onClick?: () => void;
  size?: 'sm' | 'md' | 'lg';
}

export function AnimatedButton({ label, style, onClick, size = 'md' }: AnimatedButtonProps) {
  const className = `anim-btn anim-btn--${style} anim-btn--${size}`;

  switch (style) {
    case 'glow':
      return (
        <motion.button
          className={className}
          onClick={onClick}
          whileHover={{ scale: 1.05, boxShadow: '0 0 40px rgba(108, 92, 231, 0.6)' }}
          whileTap={{ scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 400, damping: 15 }}
        >
          <span className="btn-glow-bg" />
          <span className="btn-text">{label}</span>
        </motion.button>
      );

    case 'liquid':
      return (
        <motion.button
          className={className}
          onClick={onClick}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <span className="btn-liquid-blob" />
          <span className="btn-text">{label}</span>
        </motion.button>
      );

    case 'morph':
      return (
        <motion.button
          className={className}
          onClick={onClick}
          whileHover={{
            borderRadius: '30% 70% 70% 30% / 30% 30% 70% 70%',
            scale: 1.05,
          }}
          whileTap={{ scale: 0.95 }}
          transition={{ duration: 0.4, ease: 'easeInOut' }}
        >
          <span className="btn-text">{label}</span>
        </motion.button>
      );

    case 'magnetic':
      return (
        <motion.button
          className={className}
          onClick={onClick}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          transition={{ type: 'spring', stiffness: 300, damping: 10 }}
        >
          <span className="btn-magnetic-field" />
          <span className="btn-text">{label}</span>
        </motion.button>
      );

    case 'neon':
      return (
        <motion.button
          className={className}
          onClick={onClick}
          whileHover={{
            textShadow: '0 0 20px #fff, 0 0 40px #6c5ce7, 0 0 80px #6c5ce7',
            boxShadow: '0 0 20px rgba(108,92,231,0.5), inset 0 0 20px rgba(108,92,231,0.1)',
          }}
          whileTap={{ scale: 0.95 }}
        >
          <span className="btn-text">{label}</span>
        </motion.button>
      );

    case 'glassmorphism':
      return (
        <motion.button
          className={className}
          onClick={onClick}
          whileHover={{ backdropFilter: 'blur(20px)', scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
        >
          <span className="btn-glass-shine" />
          <span className="btn-text">{label}</span>
        </motion.button>
      );

    case 'aurora':
      return (
        <motion.button
          className={className}
          onClick={onClick}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <span className="btn-aurora-bg" />
          <span className="btn-text">{label}</span>
        </motion.button>
      );

    case 'cyber':
      return (
        <motion.button
          className={className}
          onClick={onClick}
          whileHover={{
            clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0% 100%)',
            scale: 1.05,
          }}
          whileTap={{ scale: 0.95 }}
        >
          <span className="btn-cyber-glitch" />
          <span className="btn-text">{label}</span>
          <span className="btn-cyber-corner btn-cyber-corner--tl" />
          <span className="btn-cyber-corner btn-cyber-corner--br" />
        </motion.button>
      );

    default:
      return (
        <motion.button className={className} onClick={onClick}>
          <span className="btn-text">{label}</span>
        </motion.button>
      );
  }
}

export function ButtonShowcase() {
  const styles: ButtonStyle[] = [
    'glow',
    'liquid',
    'morph',
    'magnetic',
    'neon',
    'glassmorphism',
    'aurora',
    'cyber',
  ];

  return (
    <div className="button-showcase">
      <h3>Button Styles</h3>
      <div className="button-grid">
        {styles.map((style) => (
          <AnimatedButton key={style} label={style} style={style} />
        ))}
      </div>
    </div>
  );
}
