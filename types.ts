
export enum ProcessStatus {
  IDLE = 'IDLE',
  PROCESSING = 'PROCESSING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}

export type AppMode = 'REMOVE' | 'ADD';

export interface ImageConfig {
  removeText: boolean;
  removeLogos: boolean;
  preserveMetadata: boolean;
  quality: number; // 1-100
  outputFormat: 'image/jpeg' | 'image/png' | 'image/webp';
}

export interface WatermarkAddConfig {
  type: 'text' | 'image';
  // Text options
  text: string;
  textColor: string;
  fontSize: number;
  fontFamily: string;
  // Image options
  imageFile: File | null;
  imagePreviewUrl: string | null;
  imageScale: number;
  // Common options
  opacity: number; // 0-1
  rotation: number; // -180 to 180
  position: 'center' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'tile';
  margin: number;
}

export interface ImageItem {
  id: string;
  file: File;
  originalUrl: string;
  processedUrl: string | null;
  status: ProcessStatus;
  error?: string;
  name: string;
  size: number;
}

export interface ProcessResult {
  success: boolean;
  imageUrl?: string;
  error?: string;
}
