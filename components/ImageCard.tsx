import React from 'react';
import { ImageItem, ProcessStatus } from '../types';
import { formatFileSize } from '../services/utils';
import { X, CheckCircle2, AlertCircle, Loader2, Eye, Play } from 'lucide-react';
import { motion } from 'framer-motion';

interface ImageCardProps {
  item: ImageItem;
  onRemove: (id: string) => void;
  onProcess: (id: string) => void;
  onCompare: (item: ImageItem) => void;
}

const ImageCard: React.FC<ImageCardProps> = ({ item, onRemove, onProcess, onCompare }) => {
  
  const getStatusIcon = () => {
    switch (item.status) {
      case ProcessStatus.PROCESSING:
        return <Loader2 size={18} className="animate-spin text-cyber-400" />;
      case ProcessStatus.SUCCESS:
        return <CheckCircle2 size={18} className="text-green-500" />;
      case ProcessStatus.ERROR:
        return <AlertCircle size={18} className="text-red-500" />;
      default:
        return <div className="w-4 h-4 rounded-full border-2 border-zinc-600" />;
    }
  };

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.5 }}
      className="group relative bg-zinc-900 rounded-xl overflow-hidden border border-zinc-800 hover:border-zinc-600 transition-colors"
    >
      {/* Image Thumbnail */}
      <div className="aspect-square overflow-hidden bg-[url('https://grainy-gradients.vercel.app/noise.svg')] bg-zinc-950 relative">
        <img 
          src={item.processedUrl || item.originalUrl} 
          alt={item.name} 
          className={`w-full h-full object-cover transition-all duration-500 ${item.status === ProcessStatus.PROCESSING ? 'scale-105 blur-sm opacity-50' : ''}`}
        />
        
        {/* Overlay Actions */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
          {item.status === ProcessStatus.SUCCESS ? (
            <button 
              onClick={() => onCompare(item)}
              className="p-2 bg-cyber-600 text-white rounded-full hover:bg-cyber-500 transform hover:scale-110 transition-all shadow-lg"
              title="对比预览"
            >
              <Eye size={20} />
            </button>
          ) : item.status === ProcessStatus.IDLE || item.status === ProcessStatus.ERROR ? (
             <button 
              onClick={() => onProcess(item.id)}
              className="p-2 bg-white text-black rounded-full hover:bg-gray-200 transform hover:scale-110 transition-all shadow-lg"
              title="开始处理"
            >
              <Play size={20} fill="currentColor" />
            </button>
          ) : null}
        </div>

        {/* Status Badge Top Left */}
        <div className="absolute top-2 left-2 bg-black/50 backdrop-blur-md px-2 py-1 rounded-md flex items-center gap-2 border border-white/5">
          {getStatusIcon()}
        </div>
        
        {/* Remove Button Top Right */}
        <button 
          onClick={(e) => { e.stopPropagation(); onRemove(item.id); }}
          className="absolute top-2 right-2 p-1.5 bg-black/50 text-white/70 hover:text-white hover:bg-red-500/80 rounded-md backdrop-blur-md transition-colors border border-white/5 opacity-0 group-hover:opacity-100"
        >
          <X size={14} />
        </button>
      </div>

      {/* Footer Info */}
      <div className="p-3">
        <h4 className="text-xs font-medium text-zinc-300 truncate" title={item.name}>{item.name}</h4>
        <div className="flex justify-between items-center mt-1">
          <span className="text-[10px] text-zinc-500 font-mono">{formatFileSize(item.size)}</span>
          {item.status === ProcessStatus.ERROR && (
             <span className="text-[10px] text-red-400 truncate max-w-[100px]" title={item.error}>失败</span>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default ImageCard;
