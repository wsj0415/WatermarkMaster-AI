
import React, { useState, useCallback } from 'react';
import { Download, Zap, Layers, Github } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { ImageItem, ImageConfig, ProcessStatus, AppMode, WatermarkAddConfig } from './types';
import { generateId, downloadAllImages } from './services/utils';
import { removeWatermark } from './services/geminiService';
import { addWatermarkToImage } from './services/watermarkService';

import UploadArea from './components/UploadArea';
import ImageCard from './components/ImageCard';
import ControlPanel from './components/ControlPanel';
import ComparisonView from './components/ComparisonView';

const App: React.FC = () => {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [isGlobalProcessing, setIsGlobalProcessing] = useState(false);
  const [mode, setMode] = useState<AppMode>('REMOVE');
  const [apiKey, setApiKey] = useState(process.env.API_KEY || '');
  
  // Configuration for REMOVE mode
  const [config, setConfig] = useState<ImageConfig>({
    removeText: true,
    removeLogos: true,
    preserveMetadata: true,
    quality: 90,
    outputFormat: 'image/png',
  });

  // Configuration for ADD mode
  const [addConfig, setAddConfig] = useState<WatermarkAddConfig>({
    type: 'text',
    text: 'Watermark',
    textColor: '#ffffff',
    fontSize: 48,
    fontFamily: 'sans-serif',
    imageFile: null,
    imagePreviewUrl: null,
    imageScale: 20,
    opacity: 0.5,
    rotation: 0,
    position: 'bottom-right',
    margin: 5
  });

  const [comparingImage, setComparingImage] = useState<ImageItem | null>(null);

  // Handle file upload
  const handleFilesSelected = useCallback((files: File[]) => {
    const newImages: ImageItem[] = files.map(file => ({
      id: generateId(),
      file,
      originalUrl: URL.createObjectURL(file),
      processedUrl: null,
      status: ProcessStatus.IDLE,
      name: file.name,
      size: file.size
    }));
    setImages(prev => [...prev, ...newImages]);
  }, []);

  // Remove image
  const handleRemoveImage = useCallback((id: string) => {
    setImages(prev => {
      const target = prev.find(img => img.id === id);
      if (target) {
        URL.revokeObjectURL(target.originalUrl);
        if (target.processedUrl) URL.revokeObjectURL(target.processedUrl);
      }
      return prev.filter(img => img.id !== id);
    });
  }, []);

  // Process single image (Dispatches to Add or Remove service)
  const processImage = useCallback(async (id: string) => {
    const target = images.find(img => img.id === id);
    if (!target || target.status === ProcessStatus.PROCESSING) return;

    setImages(prev => prev.map(img => img.id === id ? { ...img, status: ProcessStatus.PROCESSING, error: undefined } : img));

    let result;
    
    if (mode === 'REMOVE') {
      result = await removeWatermark(target.file, config, apiKey);
    } else {
      result = await addWatermarkToImage(target.file, addConfig, config);
    }

    setImages(prev => prev.map(img => {
      if (img.id === id) {
        return {
          ...img,
          status: result.success ? ProcessStatus.SUCCESS : ProcessStatus.ERROR,
          processedUrl: result.imageUrl || null,
          error: result.error
        };
      }
      return img;
    }));
  }, [images, config, apiKey, mode, addConfig]);

  // Batch process
  const handleProcessAll = useCallback(async () => {
    const pending = images.filter(img => img.status === ProcessStatus.IDLE || img.status === ProcessStatus.ERROR);
    
    // If all are success but we switched modes/configs, we might want to allow re-processing.
    // For now, let's just process pending or allow user to reset manualy by re-uploading or we add a "Reset" feature later.
    // Actually, simply allowing to process all again if user clicks button is better UX if they changed settings.
    const targets = pending.length > 0 ? pending : images;
    
    if (targets.length === 0) return;

    setIsGlobalProcessing(true);

    // Concurrency control
    const concurrency = 3;
    for (let i = 0; i < targets.length; i += concurrency) {
      const chunk = targets.slice(i, i + concurrency);
      await Promise.all(chunk.map(img => processImage(img.id)));
    }

    setIsGlobalProcessing(false);
  }, [images, processImage]);

  const handleDownload = () => {
    downloadAllImages(images, config);
  };

  const completedCount = images.filter(img => img.status === ProcessStatus.SUCCESS).length;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-void-950 text-zinc-200 font-sans selection:bg-cyber-500/30">
      
      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        
        {/* Header */}
        <header className="h-16 border-b border-zinc-800 flex items-center justify-between px-6 bg-void-950/80 backdrop-blur z-10 flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-cyber-600 to-cyber-800 rounded-lg flex items-center justify-center shadow-lg shadow-cyber-500/20">
              <Zap className="text-white" size={18} fill="currentColor" />
            </div>
            <h1 className="font-display font-bold text-xl tracking-tight text-white">
              Watermark<span className="text-cyber-400">Master</span> AI
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
            {completedCount > 0 && (
              <button 
                onClick={handleDownload}
                className="flex items-center gap-2 bg-white text-black px-4 py-2 rounded-lg text-sm font-bold hover:bg-zinc-200 transition-colors"
              >
                <Download size={16} />
                下载全部 ({completedCount})
              </button>
            )}
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-zinc-500 hover:text-white transition-colors">
              <Github size={20} />
            </a>
          </div>
        </header>

        {/* Work Area */}
        <div className="flex-1 overflow-y-auto p-6 lg:p-10 scroll-smooth">
          <div className="max-w-7xl mx-auto space-y-8">
            
            {/* Upload Section */}
            <section>
              <UploadArea onFilesSelected={handleFilesSelected} />
            </section>

            {/* Grid Section */}
            <AnimatePresence>
              {images.length > 0 && (
                <motion.section 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="flex items-center gap-2 text-lg font-medium text-zinc-300">
                      <Layers size={20} className="text-cyber-500" />
                      任务队列
                    </h2>
                    <span className="text-xs font-mono text-zinc-500 bg-zinc-900 px-2 py-1 rounded border border-zinc-800">
                      {completedCount} / {images.length} 完成
                    </span>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                    {images.map(img => (
                      <ImageCard 
                        key={img.id} 
                        item={img} 
                        onRemove={handleRemoveImage}
                        onProcess={processImage}
                        onCompare={setComparingImage}
                      />
                    ))}
                  </div>
                </motion.section>
              )}
            </AnimatePresence>
            
            {images.length === 0 && (
              <div className="text-center pt-20 opacity-30 pointer-events-none select-none">
                <div className="text-6xl font-display font-bold text-zinc-800 mb-4">DRAG & DROP</div>
                <p className="text-zinc-600">Smart Watermark Removal & Addition</p>
              </div>
            )}

          </div>
        </div>
      </main>

      {/* Sidebar Controls */}
      <ControlPanel 
        mode={mode}
        setMode={setMode}
        config={config}
        setConfig={setConfig}
        addConfig={addConfig}
        setAddConfig={setAddConfig}
        onProcessAll={handleProcessAll}
        isProcessing={isGlobalProcessing}
        queueLength={images.filter(i => i.status !== ProcessStatus.SUCCESS).length}
        completedCount={completedCount}
        apiKey={apiKey}
        setApiKey={setApiKey}
      />

      {/* Modals */}
      {comparingImage && comparingImage.processedUrl && (
        <ComparisonView 
          originalUrl={comparingImage.originalUrl}
          processedUrl={comparingImage.processedUrl}
          onClose={() => setComparingImage(null)}
        />
      )}

    </div>
  );
};

export default App;
