import { useEffect, useRef, useState } from 'react';
import { useCreateInteraction } from '@/hooks/use-interactions';

interface Flower {
  x: number;
  y: number;
  size: number;
  color: string;
  petalCount: number;
  bloomingProgress: number; // 0 to 1
  bloomSpeed: number;
  rotation: number;
  delay: number; // Delay before starting to bloom
  createdAt: number;
}

const COLORS = [
  'hsla(280, 70%, 75%, 0.8)', // Light Purple
  'hsla(300, 60%, 80%, 0.8)', // Pink
  'hsla(260, 50%, 65%, 0.8)', // Deep Purple
  'hsla(320, 80%, 85%, 0.8)', // Magenta
  'hsla(200, 40%, 90%, 0.8)', // Blue-ish White
  'hsla(30, 80%, 85%, 0.8)',  // Peach/Gold accent
];

export function FlowerCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [flowers, setFlowers] = useState<Flower[]>([]);
  const { mutate: createInteraction } = useCreateInteraction();
  const requestRef = useRef<number>();
  const [hasBloomedBouquet, setHasBloomedBouquet] = useState(false);

  // Resize handler
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    
    window.addEventListener('resize', resize);
    resize();

    return () => window.removeEventListener('resize', resize);
  }, []);

  // Animation Loop
  const animate = (time: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw existing flowers
    flowers.forEach(flower => {
      // Check delay
      if (time < flower.createdAt + flower.delay) return;

      if (flower.bloomingProgress < 1) {
        flower.bloomingProgress += flower.bloomSpeed;
        if (flower.bloomingProgress > 1) flower.bloomingProgress = 1;
      }

      drawFlower(ctx, flower);
    });

    requestRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [flowers]);

  const drawFlower = (ctx: CanvasRenderingContext2D, flower: Flower) => {
    const { x, y, size, color, petalCount, bloomingProgress, rotation } = flower;
    const currentSize = size * easeOutElastic(bloomingProgress);

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    
    ctx.fillStyle = color;
    
    // Draw petals
    for (let i = 0; i < petalCount; i++) {
      ctx.save();
      ctx.rotate((Math.PI * 2 * i) / petalCount);
      ctx.beginPath();
      // Draw a petal shape
      ctx.ellipse(0, currentSize / 2, currentSize / 4, currentSize / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Draw center
    ctx.beginPath();
    ctx.arc(0, 0, currentSize / 4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 200, 0.9)'; // Yellow center
    ctx.fill();

    ctx.restore();
  };

  // Easing function for organic pop effect
  const easeOutElastic = (x: number): number => {
    const c4 = (2 * Math.PI) / 3;
    return x === 0
      ? 0
      : x === 1
      ? 1
      : Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * c4) + 1;
  };

  const createFlower = (x: number, y: number, delay = 0): Flower => {
    return {
      x,
      y,
      size: 20 + Math.random() * 40,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      petalCount: 5 + Math.floor(Math.random() * 4),
      bloomingProgress: 0,
      bloomSpeed: 0.01 + Math.random() * 0.02,
      rotation: Math.random() * Math.PI * 2,
      delay,
      createdAt: performance.now(),
    };
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Normal click logic (small cluster)
    spawnCluster(x, y, 1 + Math.floor(Math.random() * 3));
    
    // Track interaction backend
    createInteraction({ type: 'flower', x: Math.round(x), y: Math.round(y) });
  };

  const spawnCluster = (centerX: number, centerY: number, count: number, spread = 60) => {
    const newFlowers: Flower[] = [];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = Math.random() * spread;
      const fx = centerX + Math.cos(angle) * distance;
      const fy = centerY + Math.sin(angle) * distance;
      newFlowers.push(createFlower(fx, fy, i * 50)); // stagger bloom
    }
    setFlowers(prev => [...prev, ...newFlowers]);
  };

  const triggerBouquet = () => {
    if (hasBloomedBouquet) return;
    setHasBloomedBouquet(true);

    const canvas = canvasRef.current;
    if (!canvas) return;
    
    // Bouquet center roughly where the button is (bottom center)
    const centerX = canvas.width / 2;
    const centerY = canvas.height * 0.75; 

    // Visual effect: Massive cluster
    spawnCluster(centerX, centerY, 40, 150);
    
    // Backend tracking
    createInteraction({ type: 'bouquet', x: Math.round(centerX), y: Math.round(centerY) });
  };

  return (
    <>
      <canvas
        ref={canvasRef}
        onClick={handleCanvasClick}
        className="fixed inset-0 z-0 cursor-crosshair bg-gradient-to-b from-background via-[#1a0b2e] to-[#2d1b4e]"
      />
      
      {/* Pulsing Indicator Layer - Disappears after first bouquet */}
      {!hasBloomedBouquet && (
        <div className="fixed inset-x-0 bottom-1/4 z-10 flex justify-center pointer-events-none">
          <div 
            onClick={(e) => {
              e.stopPropagation(); // Don't trigger canvas click underneath immediately
              triggerBouquet();
            }}
            className="pointer-events-auto cursor-pointer group relative"
          >
            {/* Core Orb */}
            <div className="w-16 h-16 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center animate-pulse-glow transition-all duration-500 group-hover:bg-white/20">
              <span className="text-white/80 font-display text-sm tracking-widest uppercase">Touch</span>
            </div>
            
            {/* Outer Ripples */}
            <div className="absolute inset-0 -z-10 rounded-full border border-primary/30 animate-ping opacity-20" />
            <div className="absolute -inset-4 -z-20 rounded-full border border-accent/20 animate-ping opacity-10 animation-delay-500" />
          </div>
        </div>
      )}

      {/* Persistent UI Hints */}
      <div className="fixed bottom-8 w-full text-center pointer-events-none z-10">
        <p className={`text-white/40 font-display text-xs tracking-[0.3em] uppercase transition-opacity duration-1000 ${hasBloomedBouquet ? 'opacity-100' : 'opacity-0'}`}>
          The garden grows with your touch
        </p>
      </div>
    </>
  );
}
