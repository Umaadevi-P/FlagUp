import React, { useState, useRef, useEffect } from "react";
import { Camera, Image as ImageIcon, RefreshCw, CheckCircle, AlertCircle, Sparkles } from "lucide-react";

interface CameraUploadProps {
  onImageCaptured: (base64Image: string) => void;
  selectedImage: string | null;
  onClear: () => void;
}

const TEST_SAMPLES = [
  {
    name: "Crater Pothole",
    category: "potholes",
    url: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&w=600&q=80",
    description: "Deep pothole filled with rain water on busy narrow street."
  },
  {
    name: "Garbage Pile",
    category: "garbage",
    url: "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&w=600&q=80",
    description: "Huge pile of waste next to a primary gate."
  },
  {
    name: "Burst Water Pipe",
    category: "water_leakage",
    url: "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=600&q=80",
    description: "Fresh water pipeline spraying water high up causing road water-logging."
  },
  {
    name: "Broken Streetlight",
    category: "streetlights",
    url: "https://images.unsplash.com/photo-1509024644558-2f56ce76c490?auto=format&fit=crop&w=600&q=80",
    description: "Exposed electric wires on dark street corner."
  }
];

export default function CameraUpload({ onImageCaptured, selectedImage, onClear }: CameraUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [permissionError, setPermissionError] = useState<string | null>(null);

  // Stop stream helper
  const stopCameraStream = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    setCameraActive(false);
  };

  // Start real browser camera
  const startCamera = async () => {
    setPermissionError(null);
    setCameraActive(true);
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err: any) {
      console.error("Camera access error:", err);
      setPermissionError("Camera permission denied. Please allow camera access in your browser or choose Upload instead.");
      setCameraActive(false);
    }
  };

  // Capture image frame
  const captureFrame = () => {
    if (videoRef.current) {
      const video = videoRef.current;
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const context = canvas.getContext("2d");
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg");
        onImageCaptured(dataUrl);
        stopCameraStream();
      }
    }
  };

  useEffect(() => {
    return () => {
      // Cleanup on unmount
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [stream]);

  // Handle uploaded files
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const compressImage = (dataUrl: string, maxWidth = 800, maxHeight = 800, quality = 0.7): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL("image/jpeg", quality));
        } else {
          resolve(dataUrl);
        }
      };
      img.onerror = () => {
        resolve(dataUrl);
      };
      img.src = dataUrl;
    });
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      alert("Please upload an image file.");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = async () => {
      if (typeof reader.result === "string") {
        try {
          const compressed = await compressImage(reader.result);
          onImageCaptured(compressed);
        } catch (err) {
          onImageCaptured(reader.result);
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const selectSample = async (sampleUrl: string) => {
    try {
      const response = await fetch(sampleUrl);
      const blob = await response.blob();
      const reader = new FileReader();
      reader.onloadend = async () => {
        if (typeof reader.result === "string") {
          try {
            const compressed = await compressImage(reader.result);
            onImageCaptured(compressed);
          } catch (err) {
            onImageCaptured(reader.result);
          }
        }
      };
      reader.readAsDataURL(blob);
    } catch (e) {
      onImageCaptured(sampleUrl);
    }
  };

  return (
    <div className="space-y-4">
      {/* Display Viewport */}
      <div className="relative border border-slate-100 rounded-3xl overflow-hidden aspect-video flex flex-col items-center justify-center bg-slate-900 shadow-inner">
        {selectedImage ? (
          /* Preview Mode */
          <div className="relative w-full h-full">
            <img
              src={selectedImage}
              alt="Preview of reported issue"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md text-emerald-400 px-3 py-1 rounded-full text-xs font-semibold flex items-center space-x-1.5 shadow-md">
              <CheckCircle className="h-3.5 w-3.5" />
              <span>Photo Attached</span>
            </div>
            <button
              id="btn-clear-photo"
              onClick={onClear}
              className="absolute bottom-3 right-3 bg-emerald-500 hover:bg-emerald-600 text-white p-2.5 rounded-full shadow-lg transition-all"
              title="Remove Photo"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        ) : cameraActive ? (
          /* Live Camera Capture Viewport */
          <div className="relative w-full h-full flex flex-col justify-between">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="absolute inset-0 w-full h-full object-cover"
            />
            
            {/* HUD guidelines lines */}
            <div className="absolute inset-6 border border-white/10 pointer-events-none rounded-xl" />

            {/* Bottom Camera controls */}
            <div className="absolute bottom-3 inset-x-0 flex justify-center space-x-4 px-4 z-10">
              <button
                id="btn-capture"
                type="button"
                onClick={captureFrame}
                className="bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-2 rounded-xl text-xs font-bold shadow-md transition-all"
              >
                Capture Frame
              </button>
              <button
                id="btn-cancel-camera"
                type="button"
                onClick={stopCameraStream}
                className="bg-slate-800/95 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-xl text-xs font-bold transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          /* Initial State Display */
          <div className="p-4 text-center space-y-4">
            <div className="mx-auto h-12 w-12 rounded-2xl bg-slate-800 flex items-center justify-center text-emerald-400">
              <Camera className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-bold text-white tracking-wide">Attach Civic Concern Photo</p>
              <p className="text-xs text-slate-400 font-light mt-1">
                Provide a photo via your device camera or upload a file
              </p>
            </div>

            {/* Separate buttons as requested: Camera and Upload */}
            <div className="flex justify-center space-x-3 pt-1">
              <button
                id="btn-split-camera"
                type="button"
                onClick={startCamera}
                className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-sm transition-all flex items-center space-x-1.5"
              >
                <Camera className="h-4 w-4" />
                <span>Camera</span>
              </button>
              <button
                id="btn-split-upload"
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-sm transition-all flex items-center space-x-1.5"
              >
                <ImageIcon className="h-4 w-4" />
                <span>Upload File</span>
              </button>
            </div>

            <input
              ref={fileInputRef}
              id="camera-file-input"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>
        )}
      </div>

      {/* Permission Error Display */}
      {permissionError && (
        <div className="bg-red-50 border border-red-100 p-3 rounded-2xl text-xs text-red-600 flex items-start space-x-2">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{permissionError}</span>
        </div>
      )}

      {/* Quick Tester Presets */}
      {!selectedImage && !cameraActive && (
        <div className="bg-white border border-slate-100 p-4 rounded-3xl shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-700 flex items-center space-x-1">
              <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
              <span>Instant Test Samples</span>
            </h4>
            <span className="text-[9px] text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full font-bold">
              Instant AI
            </span>
          </div>
          <p className="text-[10px] text-slate-400 font-light">
            No civic photo ready? Tap a pre-loaded concern below to simulate a real-time smart diagnosis.
          </p>

          <div className="grid grid-cols-2 gap-2 mt-2">
            {TEST_SAMPLES.map((sample, index) => (
              <button
                key={index}
                id={`btn-sample-${sample.category}`}
                type="button"
                onClick={() => selectSample(sample.url)}
                className="flex items-center space-x-2 text-left bg-slate-50 hover:bg-slate-100 hover:border-emerald-500/20 border border-slate-100 p-2 rounded-xl transition-all"
              >
                <img
                  src={sample.url}
                  alt={sample.name}
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-lg object-cover bg-slate-200 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-[10px] font-bold text-slate-700 leading-tight truncate">{sample.name}</p>
                  <p className="text-[9px] text-slate-400 font-light truncate capitalize">
                    {sample.category.replace("_", " ")}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
