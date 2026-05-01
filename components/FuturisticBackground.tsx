import React, { useEffect, useRef } from 'react';

interface FuturisticBackgroundProps {
  state: 'idle' | 'scanning';
}

const FuturisticBackground: React.FC<FuturisticBackgroundProps> = ({ state }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    // Particles (Floating Dots)
    const particles: Particle[] = [];
    const particleCount = Math.min(Math.floor((width * height) / 10000), 100);

    class Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      alpha: number;

      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 0.4;
        this.vy = (Math.random() - 0.5) * 0.4;
        this.size = Math.random() * 3 + 1.5;
        this.alpha = Math.random() * 0.3 + 0.1; // Reduced opacity (0.1 - 0.4)
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;
        if (this.x < 0) this.x = width;
        if (this.x > width) this.x = 0;
        if (this.y < 0) this.y = height;
        if (this.y > height) this.y = 0;
      }

      draw() {
        if (!ctx) return;
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = '#64748b'; // Slate 500
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0;
      }
    }

    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle());
    }

    // Soft Blur Bubbles (Drifting Gradients) - Decreased Opacity
    const blobs = [
      { x: width * 0.2, y: height * 0.3, color: 'rgba(56, 189, 248, 0.3)', r: 300, vx: 0.15, vy: 0.2 }, 
      { x: width * 0.8, y: height * 0.7, color: 'rgba(99, 102, 241, 0.3)', r: 350, vx: -0.1, vy: -0.15 }, 
      { x: width * 0.5, y: height * 0.5, color: 'rgba(168, 85, 247, 0.08)', r: 250, vx: 0.2, vy: -0.1 },
    ];

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      // 1. Draw Soft Blur Bubbles
      blobs.forEach(blob => {
        blob.x += blob.vx;
        blob.y += blob.vy;
        
        if(blob.x < -100 || blob.x > width + 100) blob.vx *= -1;
        if(blob.y < -100 || blob.y > height + 100) blob.vy *= -1;

        const g = ctx.createRadialGradient(blob.x, blob.y, 0, blob.x, blob.y, blob.r);
        g.addColorStop(0, blob.color);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(blob.x, blob.y, blob.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // 2. Draw Floating Dots (Particles)
      particles.forEach(p => {
        p.update();
        p.draw();
      });
      
      // Optional: Very subtle connections for "tech/travel network" feel
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)'; 
      ctx.lineWidth = 0.5;
      for (let i = 0; i < particles.length; i++) {
        // Only connect a subset to avoid clutter
        if (i % 2 === 0) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < 80) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
        }
      }

      requestAnimationFrame(animate);
    };

    const animationId = requestAnimationFrame(animate);

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
    };
  }, [state]);

  return (
    <div className="fixed inset-0 z-0 pointer-events-none bg-white">
      <canvas ref={canvasRef} className="block" />
    </div>
  );
};

export default FuturisticBackground;