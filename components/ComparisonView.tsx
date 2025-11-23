import React, { useState, useRef, useEffect, useCallback } from 'react';
import { MoveHorizontal, X } from 'lucide-react';

interface ComparisonViewProps {
  originalUrl: string;
  processedUrl: string;
  onClose: () => void;
}

const ComparisonView: React.FC<ComparisonViewProps> = ({ originalUrl, processedUrl, onClose }) => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = () => setIsDragging(true);
  const handleMouseUp = () => setIsDragging(false);

  const handleMove = useCallback((clientX: number) => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
      const percentage = (x / rect.width) * 100;
      setSliderPosition(percentage);
    }
  }, []);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) handleMove(e.clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (isDragging) handleMove(e.touches[0].clientX);
  };

  useEffect(() => {
    const handleGlobalMouseUp = () => setIsDragging(false);
    window.addEventListener('mouseup', handleGlobalMouseUp);
    window.addEventListener('touchend', handleGlobalMouseUp);
    return () => {
      window.removeEventListener('mouseup', handleGlobalMouseUp);
      window.removeEventListener('touchend', handleGlobalMouseUp);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-5xl bg-void-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col h-[80vh]">
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-zinc-800 bg-void-950">
          <h3 className="text-lg font-display font-semibold text-white">效果对比 (Before / After)</h3>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-zinc-800 rounded-full text-zinc-400 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Canvas */}
        <div 
          ref={containerRef}
          className="relative flex-1 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] bg-zinc-900 cursor-col-resize overflow-hidden select-none"
          onMouseDown={handleMouseDown}
          onTouchStart={handleMouseDown}
          onMouseMove={handleMouseMove}
          onTouchMove={handleTouchMove}
        >
          {/* After Image (Base) */}
          <img 
            src={processedUrl} 
            alt="Processed" 
            className="absolute inset-0 w-full h-full object-contain pointer-events-none"
          />

          {/* Before Image (Clipped) */}
          <div 
            className="absolute inset-0 overflow-hidden"
            style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
          >
            <img 
              src={originalUrl} 
              alt="Original" 
              className="absolute inset-0 w-full h-full object-contain pointer-events-none"
            />
          </div>

          {/* Slider Handle */}
          <div 
            className="absolute top-0 bottom-0 w-1 bg-cyber-400 cursor-col-resize z-10 shadow-[0_0_10px_rgba(45,212,191,0.5)]"
            style={{ left: `${sliderPosition}%` }}
          >
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-cyber-400 rounded-full flex items-center justify-center shadow-lg">
              <MoveHorizontal size={20} className="text-void-950" />
            </div>
          </div>
          
          {/* Labels */}
          <div className="absolute top-4 left-4 bg-black/50 text-white text-xs px-2 py-1 rounded backdrop-blur-md border border-white/10 pointer-events-none">
            原始图片
          </div>
          <div className="absolute top-4 right-4 bg-cyber-900/50 text-cyber-200 text-xs px-2 py-1 rounded backdrop-blur-md border border-cyber-500/30 pointer-events-none">
            AI 处理后
          </div>
        </div>
        
        <div className="p-4 bg-void-950 text-center text-zinc-500 text-sm border-t border-zinc-800">
          拖动滑块查看处理细节差异
        </div>
      </div>
    </div>
  );
};

export default ComparisonView;
