import React, { useRef, useState } from 'react';
import { UploadCloud, ImagePlus, FileWarning } from 'lucide-react';
import { motion } from 'framer-motion';

interface UploadAreaProps {
  onFilesSelected: (files: File[]) => void;
}

const UploadArea: React.FC<UploadAreaProps> = ({ onFilesSelected }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndPassFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndPassFiles(Array.from(e.target.files));
    }
  };

  const validateAndPassFiles = (files: File[]) => {
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    const validFiles = files.filter(file => validTypes.includes(file.type));
    
    if (validFiles.length < files.length) {
      alert("部分文件格式不支持，仅支持 JPG, PNG, WebP");
    }
    
    if (validFiles.length > 0) {
      onFilesSelected(validFiles);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`relative group cursor-pointer border-2 border-dashed rounded-3xl p-10 transition-all duration-300 ease-out
        ${isDragOver 
          ? 'border-cyber-400 bg-cyber-900/20 shadow-[0_0_30px_rgba(45,212,191,0.2)]' 
          : 'border-zinc-800 bg-void-900 hover:border-zinc-600 hover:bg-zinc-900/50'
        }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
    >
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        multiple
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileSelect}
      />
      
      <div className="flex flex-col items-center justify-center text-center gap-4">
        <div className={`p-4 rounded-full transition-colors duration-300 ${isDragOver ? 'bg-cyber-500/20 text-cyber-400' : 'bg-zinc-800 text-zinc-400 group-hover:text-zinc-200 group-hover:bg-zinc-700'}`}>
          {isDragOver ? <ImagePlus size={32} /> : <UploadCloud size={32} />}
        </div>
        <div className="space-y-2">
          <h3 className="text-xl font-display font-semibold text-zinc-100">
            点击或拖拽上传图片
          </h3>
          <p className="text-sm text-zinc-500">
            支持批量上传 (JPG, PNG, WebP) <br/>
            最大支持 10MB / 张
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default UploadArea;
