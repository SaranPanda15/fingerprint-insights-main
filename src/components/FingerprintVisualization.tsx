import { useEffect, useRef } from "react";

const FingerprintVisualization = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth * 2;
      canvas.height = canvas.offsetHeight * 2;
      ctx.scale(2, 2);
    };
    resize();
    window.addEventListener("resize", resize);

    let animationFrame: number;
    let time = 0;

    const draw = () => {
      const width = canvas.offsetWidth;
      const height = canvas.offsetHeight;
      
      ctx.clearRect(0, 0, width, height);
      
      const centerX = width / 2;
      const centerY = height / 2;
      
      // Draw fingerprint-like concentric patterns
      for (let i = 0; i < 20; i++) {
        const radius = 30 + i * 12;
        const offset = Math.sin(time * 0.002 + i * 0.3) * 5;
        
        ctx.beginPath();
        ctx.strokeStyle = `hsla(234, 85%, 55%, ${0.3 - i * 0.012})`;
        ctx.lineWidth = 2;
        
        // Create organic wave pattern
        for (let angle = 0; angle < Math.PI * 2; angle += 0.02) {
          const wave = Math.sin(angle * 8 + time * 0.003 + i) * 3;
          const x = centerX + Math.cos(angle) * (radius + offset + wave);
          const y = centerY + Math.sin(angle) * (radius * 0.7 + offset + wave);
          
          if (angle === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.closePath();
        ctx.stroke();
      }

      // Draw scanning line effect
      const scanY = ((time * 0.5) % height);
      const gradient = ctx.createLinearGradient(0, scanY - 40, 0, scanY + 40);
      gradient.addColorStop(0, "hsla(175, 70%, 50%, 0)");
      gradient.addColorStop(0.5, "hsla(175, 70%, 50%, 0.4)");
      gradient.addColorStop(1, "hsla(175, 70%, 50%, 0)");
      
      ctx.fillStyle = gradient;
      ctx.fillRect(centerX - 150, scanY - 40, 300, 80);

      // Draw data points
      for (let i = 0; i < 8; i++) {
        const angle = (time * 0.001 + i * (Math.PI / 4));
        const distance = 100 + Math.sin(time * 0.002 + i) * 20;
        const x = centerX + Math.cos(angle) * distance;
        const y = centerY + Math.sin(angle) * distance * 0.7;
        
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(280, 70%, 55%, ${0.6 + Math.sin(time * 0.005 + i) * 0.4})`;
        ctx.fill();
      }

      time++;
      animationFrame = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animationFrame);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full"
      style={{ width: "100%", height: "100%" }}
    />
  );
};

export default FingerprintVisualization;
