import React, { useEffect, useRef, useState } from 'react';
import {
  Upload,
  Camera,
  Video,
  X,
  ScanEye,
  Sparkles,
  CheckCircle2,
  RotateCw,
  Info,
  Image as ImageIcon,
  AlertCircle
} from 'lucide-react';

import { api, BananaPredictionResult } from '../services/api';

export const RipenessAssessmentPage: React.FC = () => {
  const [selectedFruit, setSelectedFruit] = useState('Bananas');
  const [selectedVariety, setSelectedVariety] = useState('Standard Banana');
  const [rfidTag, setRfidTag] = useState('RFID-9941-A');

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [prediction, setPrediction] =
    useState<BananaPredictionResult | null>(null);

  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraOpen(false);
  };

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const startCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera access is not supported by this browser. Use HTTPS or localhost.');
      return;
    }
    try {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play().catch(() => undefined);
        }
      }, 0);
    } catch (err) {
      console.error(err);
      setCameraError('Unable to access the camera. Allow camera permission and close other apps using it.');
    }
  };

  const captureCameraFrame = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) {
      setCameraError('Camera is not ready. Wait for the preview and try again.');
      return;
    }
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d');
    if (!context) {
      setCameraError('Could not capture the camera frame. Please try again.');
      return;
    }
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (!blob) {
        setCameraError('Could not create an image from the camera frame.');
        return;
      }
      const file = new File([blob], `banana-camera-${Date.now()}.jpg`, { type: 'image/jpeg' });
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setPrediction(null);
      setError(null);
      setCameraError(null);
      stopCamera();
    }, 'image/jpeg', 0.92);
  };

  const handleFileChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file.');
      return;
    }

    setSelectedFile(file);
    setError(null);
    setPrediction(null);

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  };

  const handleAnalyze = async () => {
    if (!selectedFile) {
      setError('Please upload a banana image first.');
      return;
    }

    if (selectedFruit !== 'Bananas') {
      setError(
        'The current AI model is trained for banana images only. Please select Bananas.'
      );
      return;
    }

    try {
      setAnalyzing(true);
      setError(null);

      const result = await api.predictBananaImage(selectedFile);

      setPrediction(result);
      setNotification(`Analysis completed: ${getPredictionLabel(result.prediction)}`);
      window.setTimeout(() => setNotification(null), 4000);
    } catch (err) {
      console.error(err);

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Unable to connect to the AI backend.');
      }
    } finally {
      setAnalyzing(false);
    }
  };

  const getPredictionLabel = (value: string) => {
    switch (value) {
      case 'ARTIFICIAL':
        return 'Artificial Ripening';
      case 'NATURAL':
        return 'Natural Ripening';
      case 'UNRIPED':
        return 'Unripe';
      default:
        return value;
    }
  };

  const getPredictionDescription = (value: string) => {
    switch (value) {
      case 'ARTIFICIAL':
        return 'The model classified this banana image as artificially ripened.';
      case 'NATURAL':
        return 'The model classified this banana image as naturally ripened.';
      case 'UNRIPED':
        return 'The model classified this banana image as unripe.';
      default:
        return 'AI classification completed.';
    }
  };

  return (
    <div id="ripeness-assessment-page" className="space-y-6">
      {notification && (
        <div role="status" aria-live="polite" className="fixed top-5 right-5 z-[100] flex items-center gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm font-semibold text-emerald-800 shadow-xl">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          <span>{notification}</span>
          <button type="button" onClick={() => setNotification(null)} aria-label="Dismiss notification" className="ml-2 text-emerald-700 hover:text-emerald-900">×</button>
        </div>
      )}



      {/* Header / Configuration */}
      <div className="p-6 bg-white border border-slate-200/80 rounded-2xl shadow-xs">

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100">

          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 uppercase tracking-wider">
              <Sparkles className="w-4 h-4" />
              <span>EfficientNet-B0 Vision AI</span>
            </div>

            <h2 className="text-lg font-bold text-slate-900 mt-1">
              AI Fruit Ripeness & Quality Inspector
            </h2>

            <p className="text-xs text-slate-500 mt-0.5">
              Upload a banana image to classify ripening condition using the trained AI model.
            </p>
          </div>

          <button
            id="btn-analyze-banana"
            onClick={handleAnalyze}
            disabled={analyzing || !selectedFile}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {analyzing ? (
              <>
                <RotateCw className="w-4 h-4 animate-spin" />
                Analyzing Image...
              </>
            ) : (
              <>
                <ScanEye className="w-4 h-4" />
                Analyze Banana
              </>
            )}
          </button>

        </div>

        {/* Parameters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5">

          {/* Fruit */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Fruit Commodity
            </label>

            <select
              id="select-fruit-type"
              value={selectedFruit}
              onChange={(e) => setSelectedFruit(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            >
              <option value="Bananas">🍌 Bananas</option>
              <option value="Apples">🍎 Apples</option>
              <option value="Mangoes">🥭 Mangoes</option>
              <option value="Avocados">🥑 Avocados</option>
              <option value="Berries">🍓 Berries</option>
              <option value="Citrus">🍊 Citrus</option>
              <option value="Grapes">🍇 Grapes</option>
              <option value="Peaches">🍑 Peaches</option>
            </select>
          </div>

          {/* Variety */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Cultivar / Variety
            </label>

            <select
              id="select-fruit-variety"
              value={selectedVariety}
              onChange={(e) => setSelectedVariety(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            >
              <option value="Standard Banana">
                Standard Banana
              </option>
              <option value="Cavendish">
                Cavendish
              </option>
            </select>
          </div>

          {/* RFID */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Pallet RFID / Batch Reference
            </label>

            <input
              id="input-rfid-tag"
              type="text"
              value={rfidTag}
              onChange={(e) => setRfidTag(e.target.value)}
              placeholder="e.g. RFID-8821"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            />
          </div>

        </div>
      </div>

      {/* Image Upload */}
      <div className="p-6 bg-white border border-slate-200/80 rounded-2xl shadow-xs">

        <div className="flex items-center gap-2 mb-4">
          <ImageIcon className="w-5 h-5 text-emerald-600" />

          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Banana Image Analysis
            </h3>

            <p className="text-xs text-slate-500">
              Upload an image, take a photo, or capture a frame from the live camera preview.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

          {/* Image input options */}
          <div className="min-h-[220px] border-2 border-dashed border-slate-300 rounded-2xl flex flex-col items-center justify-center gap-3 p-5">
            <Upload className="w-9 h-9 text-emerald-600" />
            <span className="text-sm font-semibold text-slate-800">Choose how to scan</span>
            <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-2 w-full">
              <label htmlFor="banana-image-upload" className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer">
                <Upload className="w-4 h-4" /> Upload Image
              </label>
              <input id="banana-image-upload" type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} className="hidden" />
              <label htmlFor="banana-camera-capture" className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-emerald-300 bg-white hover:bg-emerald-50 text-emerald-800 text-xs font-semibold cursor-pointer">
                <Camera className="w-4 h-4" /> Open Camera
              </label>
              <input id="banana-camera-capture" type="file" accept="image/*" capture="environment" onChange={handleFileChange} className="hidden" />
              <button type="button" onClick={startCamera} className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold">
                <Video className="w-4 h-4" /> Live Camera Feed
              </button>
            </div>
            <p className="text-[11px] text-slate-500 text-center">Upload a saved photo, take a new photo, or use the live preview.</p>
          </div>

          {/* Preview */}
          <div className="min-h-[220px] rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center overflow-hidden">

            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Selected banana"
                className="max-h-[260px] max-w-full object-contain rounded-xl"
              />
            ) : (
              <div className="text-center">
                <ImageIcon className="w-10 h-10 text-slate-300 mx-auto mb-2" />

                <p className="text-xs text-slate-400">
                  Image preview will appear here
                </p>
              </div>
            )}

          </div>

        </div>

        {cameraOpen && (
          <div className="mt-5 rounded-2xl border border-emerald-200 bg-slate-950 p-3 sm:p-4">
            <div className="flex items-center justify-between gap-3 mb-3">
              <p className="text-sm font-semibold text-white">Live Camera Preview</p>
              <button type="button" onClick={stopCamera} aria-label="Close camera" className="p-2 rounded-lg text-white hover:bg-white/10"><X className="w-5 h-5" /></button>
            </div>
            <video ref={videoRef} autoPlay muted playsInline className="w-full max-h-[420px] rounded-xl bg-black object-contain" />
            <div className="flex justify-center mt-3">
              <button type="button" onClick={captureCameraFrame} className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 px-5 py-3 text-sm font-semibold text-white">
                <Camera className="w-4 h-4" /> Capture &amp; Use Photo
              </button>
            </div>
          </div>
        )}
        {cameraError && (
          <div role="alert" className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">{cameraError}</div>
        )}

        {/* Selected file */}
        {selectedFile && (
          <div className="mt-4 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl">

            <div className="flex items-center justify-between gap-3">

              <div>
                <p className="text-xs font-semibold text-slate-800">
                  {selectedFile.name}
                </p>

                <p className="text-[10px] text-slate-500 mt-0.5">
                  {(selectedFile.size / 1024).toFixed(1)} KB
                </p>
              </div>

              <span className="text-[10px] font-semibold text-emerald-600">
                Ready for analysis
              </span>

            </div>

          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mt-4 p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-3">

            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />

            <div>
              <p className="text-xs font-bold text-rose-800">
                Analysis Error
              </p>

              <p className="text-xs text-rose-700 mt-1">
                {error}
              </p>
            </div>

          </div>
        )}

      </div>

      {/* AI Result: show predicted class only, without percentages */}
      {prediction && (
        <div className="p-6 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <span className="text-[10px] font-mono text-slate-400">AI PREDICTION</span>
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="py-8 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Predicted Class</p>
            <div className="mt-3 text-3xl font-bold text-emerald-700">
              {getPredictionLabel(prediction.prediction)}
            </div>
            <p className="text-sm text-slate-600 mt-3">{getPredictionDescription(prediction.prediction)}</p>
          </div>
          <div className="pt-4 border-t border-slate-100 text-xs text-slate-500 flex items-start gap-2">
            <Info className="w-4 h-4 text-slate-400 shrink-0" />
            <span>Classification generated by the EfficientNet-B0 banana image model. Only the predicted class is displayed.</span>
          </div>
        </div>
      )}

      {/* Information / Recommendation */}
      {prediction && (
        <div className="p-5 bg-emerald-50/60 border border-emerald-200/80 rounded-2xl shadow-xs">

          <h4 className="text-xs font-bold text-emerald-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">

            <CheckCircle2 className="w-4 h-4 text-emerald-600" />

            AI Classification Result

          </h4>

          <p className="text-xs text-emerald-950">
            The uploaded banana image has been processed by the trained
            image-classification model. The result above represents the
            model's predicted class and class probabilities.
          </p>

        </div>
      )}

    </div>
  );
};