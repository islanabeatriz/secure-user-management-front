import { memo } from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface Wave {
  y: number;
  amplitude: number;
  gradient: 'blueGradient' | 'cyanGradient' | 'lightBlueGradient';
  glow: 'glow1' | 'glow2';
  strokeWidth: number;
  shapeDuration: number;
  drift: [number, number];
  driftDuration: number;
}

const WAVES: Wave[] = [
  { y: 300, amplitude: 100, gradient: 'blueGradient', glow: 'glow1', strokeWidth: 3, shapeDuration: 4, drift: [-500, 500], driftDuration: 15 },
  { y: 400, amplitude: 50, gradient: 'cyanGradient', glow: 'glow2', strokeWidth: 2.5, shapeDuration: 5, drift: [500, -500], driftDuration: 20 },
  { y: 500, amplitude: 20, gradient: 'lightBlueGradient', glow: 'glow1', strokeWidth: 2, shapeDuration: 6, drift: [-300, 300], driftDuration: 25 },
  { y: 200, amplitude: 30, gradient: 'blueGradient', glow: 'glow2', strokeWidth: 2.5, shapeDuration: 5.5, drift: [400, -600], driftDuration: 18 },
  { y: 250, amplitude: 20, gradient: 'cyanGradient', glow: 'glow1', strokeWidth: 2, shapeDuration: 4.5, drift: [-400, 400], driftDuration: 22 },
  { y: 600, amplitude: 20, gradient: 'lightBlueGradient', glow: 'glow2', strokeWidth: 3, shapeDuration: 7, drift: [300, -700], driftDuration: 28 },
];

function wavePath(y: number, controlY: number): string {
  return `M-500,${y} Q-250,${controlY} 0,${y} T500,${y} T1000,${y} T1500,${y} T2000,${y} T2500,${y}`;
}

// Generated once per page load so particles keep their position across re-renders.
const PARTICLES = Array.from({ length: 8 }, (_, i) => ({
  color: i % 2 === 0 ? '0, 180, 255' : '100, 200, 255',
  left: Math.random() * 100,
  top: Math.random() * 100,
  dx: Math.random() * 150 - 75,
  dy: Math.random() * 150 - 75,
  duration: Math.random() * 8 + 8,
  delay: Math.random() * 4,
}));

function GradientStops({ rgb, peak }: { rgb: string; peak: number }) {
  return (
    <>
      <stop offset="0%" stopColor={`rgba(${rgb}, 0)`} />
      <stop offset="50%" stopColor={`rgba(${rgb}, ${peak})`} />
      <stop offset="100%" stopColor={`rgba(${rgb}, 0)`} />
    </>
  );
}

export const WavyBackground = memo(function WavyBackground() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-black" aria-hidden="true">
      <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="blueGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <GradientStops rgb="0, 100, 255" peak={0.6} />
          </linearGradient>
          <linearGradient id="cyanGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <GradientStops rgb="0, 200, 255" peak={0.5} />
          </linearGradient>
          <linearGradient id="lightBlueGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <GradientStops rgb="100, 180, 255" peak={0.4} />
          </linearGradient>
          {[
            ['glow1', 8],
            ['glow2', 12],
          ].map(([id, blur]) => (
            <filter key={id} id={String(id)}>
              <feGaussianBlur stdDeviation={blur} result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          ))}
        </defs>

        {WAVES.map((wave) => {
          const restPath = wavePath(wave.y, wave.y - wave.amplitude);
          return (
            <motion.path
              key={`${wave.y}-${wave.gradient}`}
              d={restPath}
              stroke={`url(#${wave.gradient})`}
              strokeWidth={wave.strokeWidth}
              fill="none"
              filter={`url(#${wave.glow})`}
              animate={
                reduceMotion
                  ? undefined
                  : {
                      d: [restPath, wavePath(wave.y, wave.y + wave.amplitude), restPath],
                      x: wave.drift,
                    }
              }
              transition={{
                d: { duration: wave.shapeDuration, repeat: Infinity, ease: 'easeInOut' },
                x: { duration: wave.driftDuration, repeat: Infinity, ease: 'linear' },
              }}
            />
          );
        })}
      </svg>

      {!reduceMotion && (
        <div className="absolute inset-0">
          {PARTICLES.map((p, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full"
              style={{
                width: '3px',
                height: '3px',
                background: `radial-gradient(circle, rgba(${p.color}, 0.6) 0%, transparent 70%)`,
                boxShadow: `0 0 10px rgba(${p.color}, 0.5)`,
                left: `${p.left}%`,
                top: `${p.top}%`,
              }}
              animate={{
                x: [0, p.dx],
                y: [0, p.dy],
                opacity: [0, 0.8, 0],
                scale: [0, 1.5, 0],
              }}
              transition={{
                duration: p.duration,
                repeat: Infinity,
                delay: p.delay,
                ease: 'easeInOut',
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
});
