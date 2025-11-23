import JSZip from 'jszip';
import FileSaver from 'file-saver';
import { ImageItem, ImageConfig } from '../types';

export const generateId = () => Math.random().toString(36).substring(2, 9);

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Function to compress/format image before download
export const processImageForDownload = (
  dataUrl: string, 
  config: ImageConfig
): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error("Canvas context error"));
        return;
      }
      ctx.drawImage(img, 0, 0);
      
      // Handle quality and format
      const quality = config.quality / 100; 
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error("Blob creation failed"));
        },
        config.outputFormat,
        quality
      );
    };
    img.onerror = reject;
    img.src = dataUrl;
  });
};

export const downloadAllImages = async (images: ImageItem[], config: ImageConfig) => {
  const zip = new JSZip();
  const processedImages = images.filter(img => img.status === 'SUCCESS' && img.processedUrl);

  if (processedImages.length === 0) return;

  // Handle file-saver import compatibility for browser ESM
  // 兼容处理：FileSaver 可能是函数本身，也可能是包含 saveAs 的对象
  const saveAs = (FileSaver as any).saveAs || FileSaver;

  if (processedImages.length === 1) {
    // Single download
    const img = processedImages[0];
    const blob = await processImageForDownload(img.processedUrl!, config);
    const ext = config.outputFormat.split('/')[1];
    saveAs(blob, `clean_${img.name.split('.')[0]}.${ext}`);
  } else {
    // Zip download
    const folder = zip.folder("processed_images");
    
    await Promise.all(processedImages.map(async (img) => {
      const blob = await processImageForDownload(img.processedUrl!, config);
      const ext = config.outputFormat.split('/')[1];
      folder?.file(`clean_${img.name.split('.')[0]}.${ext}`, blob);
    }));

    const content = await zip.generateAsync({ type: "blob" });
    saveAs(content, "watermark_removed_batch.zip");
  }
};