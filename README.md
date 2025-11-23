# WatermarkMaster AI

![Version](https://img.shields.io/badge/version-1.0.0-cyan)
![Tech](https://img.shields.io/badge/react-19-blue)
![Model](https://img.shields.io/badge/AI-Gemini_2.5_Flash-orange)

**WatermarkMaster AI** is a professional-grade, dual-mode image processing tool designed for both removing and adding watermarks. Built with a futuristic cyber-aesthetic, it leverages **Google's Gemini 2.5 Flash Image** model for intelligent restoration and HTML5 Canvas for high-performance client-side watermarking.

---

## 🌟 Key Features

### 1. AI Intelligent Removal
Remove unwanted overlays with the power of Generative AI.
- **Smart Detection**: Automatically identifies text, logos, timestamps, and graphic overlays.
- **Content Inpainting**: intelligently reconstructs the background texture, lighting, and details behind the removed watermark.
- **Granular Control**: Toggle specifically between "Text Removal" and "Logo Removal" modes.

### 2. Custom Watermark Addition
Protect your intellectual property with a robust local watermarking engine.
- **Dual Modes**: Support for both **Text** and **Image** watermarks.
- **Full Customization**: Adjust opacity, rotation, size, margin, and position.
- **Smart Tiling**: One-click "Tile" mode to cover the entire image for maximum protection.
- **Client-Side Processing**: All addition operations happen locally in your browser for zero latency.

### 3. Professional Workflow
Designed for efficiency and bulk operations.
- **Batch Processing**: Drag and drop multiple images (JPG, PNG, WebP) and process them in parallel.
- **Real-time Comparison**: Interactive "Before & After" slider to inspect pixel-level changes.
- **Batch Export**: Download individual images or package everything into a ZIP file.
- **Format Conversion**: Export processed images as JPG, PNG, or WebP with adjustable quality settings.

---

## 🛠️ Tech Stack

- **Core**: React 19, TypeScript
- **Styling**: Tailwind CSS (Cyber/Dark Theme)
- **AI Engine**: Google GenAI SDK (`gemini-2.5-flash-image`)
- **Animation**: Framer Motion
- **Icons**: Lucide React
- **Utilities**: JSZip, FileSaver

---

## 🚀 Getting Started

### Prerequisites
You need a valid **Google Gemini API Key**.
1. Visit [Google AI Studio](https://aistudio.google.com/).
2. Create a new API Key (ensure it has access to `gemini-2.5-flash`).

### Usage Guide

1. **Enter API Key**: 
   - Open the sidebar settings panel.
   - Paste your Gemini API Key. The indicator will turn green if the format is valid.
   
2. **Upload Images**:
   - Drag and drop your images into the central upload zone.
   - Supports batch uploading.

3. **Select Mode**:
   - **Eraser Mode (Remove)**:
     - Toggle "Remove Text" or "Remove Logo".
     - Click "Start Removal".
   - **Layer Mode (Add)**:
     - Choose Text or Image type.
     - Configure style (Font, Color, Opacity, Rotation).
     - Select position (Corners, Center, or Tile).
     - Click "Start Watermarking".

4. **Review & Download**:
   - Click the "Eye" icon on any processed image to compare results.
   - Use "Download All" to save your work.

---

## 🔒 Privacy & Security

- **Watermark Removal**: Images are sent ephemerally to Google's Gemini API for processing. They are not stored on any third-party server beyond the duration of the request.
- **Watermark Addition**: Performed entirely in your browser using HTML5 Canvas. No data leaves your device.
- **API Key**: Your API key is stored only in the application's runtime memory and is never transmitted to any server other than Google's official API endpoints.

---

## 📸 Screenshots

> *Add screenshots of the interface here*

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
