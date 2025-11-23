
import React, { useState, useEffect, useRef } from 'react';
import { Settings2, Eraser, ImageIcon, FileOutput, Sliders, Loader2, Sparkles, Key, CheckCircle2, AlertCircle, X, Type, Layers, Grid, RotateCw, Move, Plus } from 'lucide-react';
import { ImageConfig, WatermarkAddConfig, AppMode } from '../types';

interface ControlPanelProps {
  mode: AppMode;
  setMode: (mode: AppMode) => void;
  config: ImageConfig;
  setConfig: React.Dispatch<React.SetStateAction<ImageConfig>>;
  addConfig: WatermarkAddConfig;
  setAddConfig: React.Dispatch<React.SetStateAction<WatermarkAddConfig>>;
  onProcessAll: () => void;
  isProcessing: boolean;
  queueLength: number;
  completedCount: number;
  apiKey: string;
  setApiKey: (key: string) => void;
}

const ControlPanel: React.FC<ControlPanelProps> = ({ 
  mode,
  setMode,
  config, 
  setConfig, 
  addConfig,
  setAddConfig,
  onProcessAll, 
  isProcessing,
  queueLength,
  completedCount,
  apiKey,
  setApiKey
}) => {
  
  const [keyStatus, setKeyStatus] = useState<'idle' | 'valid' | 'invalid'>('idle');
  const [showError, setShowError] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!apiKey) {
      setKeyStatus('idle');
      setShowError(false);
      return;
    }
    if (apiKey.trim().startsWith('AIza')) {
      setKeyStatus('valid');
      setShowError(false);
    } else {
      setKeyStatus('invalid');
      if (apiKey.length > 8) {
        setShowError(true);
      }
    }
  }, [apiKey]);
  
  const handleConfigChange = (key: keyof ImageConfig, value: any) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  const handleAddConfigChange = (key: keyof WatermarkAddConfig, value: any) => {
    setAddConfig(prev => ({ ...prev, [key]: value }));
  };

  const handleWatermarkImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const url = URL.createObjectURL(file);
      setAddConfig(prev => ({
        ...prev,
        imageFile: file,
        imagePreviewUrl: url
      }));
    }
  };

  return (
    <div className="w-full lg:w-80 flex-shrink-0 bg-void-900 border-t lg:border-t-0 lg:border-l border-zinc-800 flex flex-col h-auto lg:h-full overflow-y-auto sticky top-0 lg:static">
      
      {/* Mode Tabs */}
      <div className="grid grid-cols-2 p-2 border-b border-zinc-800 gap-2 sticky top-0 bg-void-900 z-10">
        <button
          onClick={() => setMode('REMOVE')}
          className={`flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-bold transition-all
            ${mode === 'REMOVE' 
              ? 'bg-zinc-800 text-white shadow-lg' 
              : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50'}`}
        >
          <Eraser size={16} />
          去水印
        </button>
        <button
          onClick={() => setMode('ADD')}
          className={`flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-bold transition-all
            ${mode === 'ADD' 
              ? 'bg-cyber-900/50 text-cyber-400 border border-cyber-900/50 shadow-lg shadow-cyber-900/20' 
              : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50'}`}
        >
          <Layers size={16} />
          加水印
        </button>
      </div>

      <div className="p-6 flex flex-col gap-6 flex-1">
        
        {mode === 'REMOVE' ? (
          /* ================= REMOVE MODE ================= */
          <>
            <div className="flex items-center gap-2 text-white">
              <Settings2 className="text-cyber-400" size={20} />
              <h2 className="font-display font-bold text-lg">智能消除设置</h2>
            </div>

            {/* API Key Input */}
            <div className="space-y-3 bg-zinc-950/50 p-4 rounded-xl border border-zinc-800/50">
              <div className="flex items-center gap-2 text-cyber-300">
                <Key size={16} />
                <span className="text-sm font-medium">API Key 配置</span>
              </div>
              
              <div className="relative">
                <input 
                  type="password" 
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="输入 Gemini API Key"
                  className={`w-full bg-zinc-900 border rounded-lg px-3 py-2 pr-10 text-sm text-zinc-100 focus:outline-none transition-colors placeholder-zinc-600 font-mono
                    ${keyStatus === 'valid' ? 'border-green-500/50 focus:border-green-500' : 
                      keyStatus === 'invalid' ? 'border-red-500/50 focus:border-red-500' : 
                      'border-zinc-700 focus:border-cyber-500'}`}
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                  {keyStatus === 'valid' && <CheckCircle2 size={16} className="text-green-500" />}
                  {keyStatus === 'invalid' && <AlertCircle size={16} className="text-red-500" />}
                </div>
              </div>

              {showError && keyStatus === 'invalid' && (
                <div className="flex items-start gap-2 p-2 bg-red-500/10 rounded border border-red-500/20">
                  <span className="text-[10px] text-red-400 flex-1 leading-tight">
                    格式似乎不正确。有效 Key 通常以 "AIza" 开头。
                  </span>
                  <button onClick={() => setShowError(false)} className="text-red-400 hover:text-red-300">
                    <X size={12} />
                  </button>
                </div>
              )}
            </div>

            {/* Remove Options */}
            <div className="space-y-4">
              <div className="flex items-center justify-between group">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-zinc-800 text-zinc-400 group-hover:text-white transition-colors">
                    <Type size={18} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-zinc-200">去除文字</span>
                    <span className="text-xs text-zinc-500">智能识别文本叠加</span>
                  </div>
                </div>
                <button 
                  onClick={() => handleConfigChange('removeText', !config.removeText)}
                  className={`w-11 h-6 rounded-full transition-colors relative ${config.removeText ? 'bg-cyber-600' : 'bg-zinc-700'}`}
                >
                  <div className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${config.removeText ? 'translate-x-5' : 'translate-x-0'}`} />
                </button>
              </div>

              <div className="flex items-center justify-between group">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-zinc-800 text-zinc-400 group-hover:text-white transition-colors">
                    <ImageIcon size={18} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-zinc-200">去除 Logo</span>
                    <span className="text-xs text-zinc-500">移除图标与标记</span>
                  </div>
                </div>
                <button 
                  onClick={() => handleConfigChange('removeLogos', !config.removeLogos)}
                  className={`w-11 h-6 rounded-full transition-colors relative ${config.removeLogos ? 'bg-cyber-600' : 'bg-zinc-700'}`}
                >
                  <div className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${config.removeLogos ? 'translate-x-5' : 'translate-x-0'}`} />
                </button>
              </div>
            </div>
          </>
        ) : (
          /* ================= ADD MODE ================= */
          <>
            <div className="flex items-center gap-2 text-white">
              <Layers className="text-cyber-400" size={20} />
              <h2 className="font-display font-bold text-lg">添加水印设置</h2>
            </div>

            {/* Type Selection */}
            <div className="flex bg-zinc-800/50 p-1 rounded-lg">
              <button
                onClick={() => handleAddConfigChange('type', 'text')}
                className={`flex-1 flex items-center justify-center gap-2 py-1.5 rounded text-xs font-bold transition-all
                  ${addConfig.type === 'text' ? 'bg-zinc-700 text-white shadow' : 'text-zinc-400 hover:text-zinc-200'}`}
              >
                <Type size={14} /> 文字模式
              </button>
              <button
                onClick={() => handleAddConfigChange('type', 'image')}
                className={`flex-1 flex items-center justify-center gap-2 py-1.5 rounded text-xs font-bold transition-all
                  ${addConfig.type === 'image' ? 'bg-zinc-700 text-white shadow' : 'text-zinc-400 hover:text-zinc-200'}`}
              >
                <ImageIcon size={14} /> 图片模式
              </button>
            </div>

            {/* Type Specific Inputs */}
            {addConfig.type === 'text' ? (
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs text-zinc-400">水印内容</label>
                  <input
                    type="text"
                    value={addConfig.text}
                    onChange={(e) => handleAddConfigChange('text', e.target.value)}
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyber-500"
                    placeholder="输入文字..."
                  />
                </div>
                <div className="flex gap-2">
                   <div className="flex-1 space-y-1">
                      <label className="text-xs text-zinc-400">颜色</label>
                      <div className="flex items-center gap-2 bg-zinc-800 border border-zinc-700 rounded-lg px-2 py-1.5">
                         <input
                           type="color"
                           value={addConfig.textColor}
                           onChange={(e) => handleAddConfigChange('textColor', e.target.value)}
                           className="w-6 h-6 rounded cursor-pointer bg-transparent border-none p-0"
                         />
                         <span className="text-xs font-mono text-zinc-300">{addConfig.textColor}</span>
                      </div>
                   </div>
                   <div className="flex-1 space-y-1">
                      <label className="text-xs text-zinc-400">大小</label>
                      <input
                        type="number"
                        value={addConfig.fontSize}
                        onChange={(e) => handleAddConfigChange('fontSize', Number(e.target.value))}
                        className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-2 py-2 text-sm text-white focus:outline-none focus:border-cyber-500"
                      />
                   </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <label className="text-xs text-zinc-400">上传水印图片</label>
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-24 border-2 border-dashed border-zinc-700 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-cyber-500 hover:bg-zinc-800/50 transition-all gap-2"
                >
                  {addConfig.imagePreviewUrl ? (
                    <img src={addConfig.imagePreviewUrl} alt="Watermark" className="h-full object-contain p-2" />
                  ) : (
                    <>
                      <Plus className="text-zinc-500" />
                      <span className="text-xs text-zinc-500">点击上传</span>
                    </>
                  )}
                </div>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/png,image/jpeg"
                  onChange={handleWatermarkImageUpload}
                />
                 <div className="space-y-1">
                    <label className="text-xs text-zinc-400">缩放 (%)</label>
                    <input
                      type="range"
                      min="5"
                      max="100"
                      value={addConfig.imageScale}
                      onChange={(e) => handleAddConfigChange('imageScale', Number(e.target.value))}
                      className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-cyber-500"
                    />
                 </div>
              </div>
            )}

            <div className="h-px bg-zinc-800/50 my-2" />

            {/* Common Controls */}
            <div className="space-y-4">
               {/* Position Grid */}
               <div className="space-y-2">
                 <div className="flex items-center justify-between">
                    <label className="text-xs text-zinc-400 flex items-center gap-1"><Move size={12}/> 位置</label>
                 </div>
                 <div className="grid grid-cols-3 gap-1 w-24 mx-auto">
                    {(['top-left', 'top-right', 'center', 'bottom-left', 'bottom-right', 'tile'] as const).map(pos => {
                       const isSelected = addConfig.position === pos;
                       // Simple visual mapping for grid
                       let gridClass = "bg-zinc-800 hover:bg-zinc-700";
                       if (pos === 'center') gridClass += " row-start-2 col-start-2";
                       if (pos === 'top-left') gridClass += " row-start-1 col-start-1";
                       if (pos === 'top-right') gridClass += " row-start-1 col-start-3";
                       if (pos === 'bottom-left') gridClass += " row-start-3 col-start-1";
                       if (pos === 'bottom-right') gridClass += " row-start-3 col-start-3";
                       if (pos === 'tile') gridClass += " row-start-2 col-start-3 bg-cyber-900/20"; // Put tile in middle right for UI balance or separate

                       if (pos === 'tile') {
                          return (
                            <button
                              key={pos}
                              onClick={() => handleAddConfigChange('position', pos)}
                              className={`col-span-3 mt-2 py-1 text-[10px] rounded border transition-all flex items-center justify-center gap-1
                                ${isSelected ? 'border-cyber-500 text-cyber-400 bg-cyber-900/30' : 'border-zinc-700 text-zinc-500 hover:border-zinc-500'}`}
                            >
                               <Grid size={10} /> 平铺全图 (Tile)
                            </button>
                          )
                       }

                       return (
                         <button
                           key={pos}
                           onClick={() => handleAddConfigChange('position', pos)}
                           className={`w-full aspect-square rounded border transition-all ${gridClass} 
                             ${isSelected ? 'border-cyber-500 bg-cyber-500/20' : 'border-zinc-700'}`}
                         />
                       );
                    })}
                 </div>
               </div>

               {/* Opacity & Rotation */}
               <div className="space-y-3">
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <label className="text-xs text-zinc-400">透明度</label>
                      <span className="text-xs text-cyber-400">{Math.round(addConfig.opacity * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0.1"
                      max="1"
                      step="0.1"
                      value={addConfig.opacity}
                      onChange={(e) => handleAddConfigChange('opacity', parseFloat(e.target.value))}
                      className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-cyber-500"
                    />
                  </div>
                  
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <label className="text-xs text-zinc-400 flex items-center gap-1"><RotateCw size={10}/> 旋转</label>
                      <span className="text-xs text-cyber-400">{addConfig.rotation}°</span>
                    </div>
                    <input
                      type="range"
                      min="-180"
                      max="180"
                      value={addConfig.rotation}
                      onChange={(e) => handleAddConfigChange('rotation', parseInt(e.target.value))}
                      className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-cyber-500"
                    />
                  </div>
               </div>
            </div>
          </>
        )}

        <div className="h-px bg-zinc-800/50 my-2" />

        {/* Global Output Settings */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-zinc-300">
              <Sliders size={16} />
              <span className="text-sm font-medium">输出质量</span>
            </div>
            <span className="text-xs font-mono text-cyber-400 bg-cyber-950 px-2 py-0.5 rounded border border-cyber-900">
              {config.quality}%
            </span>
          </div>
          <input
            type="range"
            min="50"
            max="100"
            value={config.quality}
            onChange={(e) => handleConfigChange('quality', parseInt(e.target.value))}
            className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-cyber-500 hover:accent-cyber-400"
          />
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2 text-zinc-300">
            <FileOutput size={16} />
            <span className="text-sm font-medium">输出格式</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(['image/jpeg', 'image/png', 'image/webp'] as const).map((fmt) => (
              <button
                key={fmt}
                onClick={() => handleConfigChange('outputFormat', fmt)}
                className={`px-2 py-2 rounded text-xs font-medium transition-all border
                  ${config.outputFormat === fmt 
                    ? 'bg-cyber-500/10 border-cyber-500 text-cyber-300' 
                    : 'bg-zinc-800 border-transparent text-zinc-400 hover:bg-zinc-700'}`}
              >
                {fmt.split('/')[1].toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Action Button */}
      <div className="p-6 pt-0 mt-auto">
        <button
          onClick={onProcessAll}
          disabled={isProcessing || queueLength === 0}
          className={`w-full py-4 rounded-xl font-display font-bold text-lg tracking-wide shadow-lg flex items-center justify-center gap-2 transition-all
            ${isProcessing 
              ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' 
              : queueLength === 0
                ? 'bg-zinc-800 text-zinc-600'
                : 'bg-cyber-600 hover:bg-cyber-500 text-white shadow-cyber-500/20 hover:scale-[1.02]'
            }`}
        >
          {isProcessing ? (
            <>
              <Loader2 className="animate-spin" size={24} />
              <span>处理中...</span>
            </>
          ) : (
            <>
              <Sparkles size={24} />
              <span>
                {mode === 'REMOVE' ? '开始去水印' : '开始加水印'} 
                {queueLength > 0 && `(${queueLength})`}
              </span>
            </>
          )}
        </button>
        
        {completedCount > 0 && !isProcessing && (
           <div className="text-center text-xs text-zinc-500 mt-2 animate-pulse">
             已完成 {completedCount} 张图片处理
           </div>
        )}
      </div>

    </div>
  );
};

export default ControlPanel;
