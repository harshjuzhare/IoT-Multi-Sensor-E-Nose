import React, { useState } from 'react';
import {
  Upload,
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

  const probabilityPercent = (value: number) =>
    `${(value * 100).toFixed(2)}%`;

  return (
    <div id="ripeness-assessment-page" className="space-y-6">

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
              Upload a banana photograph for AI classification.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

          {/* Upload area */}
          <label
            htmlFor="banana-image-upload"
            className="min-h-[220px] border-2 border-dashed border-slate-300 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-emerald-500 hover:bg-emerald-50/30 transition-all"
          >
            <Upload className="w-9 h-9 text-emerald-600 mb-3" />

            <span className="text-sm font-semibold text-slate-800">
              Upload Banana Image
            </span>

            <span className="text-xs text-slate-500 mt-1">
              JPG, JPEG, PNG or WEBP
            </span>

            <input
              id="banana-image-upload"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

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

      {/* AI Result */}
      {prediction && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Main Prediction */}
          <div className="lg:col-span-1 p-6 bg-white border border-slate-200/80 rounded-2xl shadow-xs">

            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-[10px] font-mono text-slate-400">
                AI PREDICTION
              </span>

              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            </div>

            <div className="mt-8 text-center">

              <div className="text-3xl font-bold text-slate-900">
                {getPredictionLabel(prediction.prediction)}
              </div>

              <p className="text-xs text-slate-500 mt-2">
                {getPredictionDescription(prediction.prediction)}
              </p>

              <div className="mt-7 p-5 rounded-2xl bg-emerald-50 border border-emerald-200">

                <span className="text-xs font-medium text-slate-600">
                  Model Confidence
                </span>

                <div className="text-4xl font-bold text-emerald-600 mt-1">
                  {prediction.confidence_percent.toFixed(2)}%
                </div>

              </div>

            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 text-xs text-slate-500 flex items-start gap-2">

              <Info className="w-4 h-4 text-slate-400 shrink-0" />

              <span>
                Prediction generated by the EfficientNet-B0 banana image
                classification model.
              </span>

            </div>

          </div>

          {/* Probabilities */}
          <div className="lg:col-span-2 p-6 bg-white border border-slate-200/80 rounded-2xl shadow-xs">

            <h4 className="text-xs font-semibold text-slate-900 uppercase tracking-wider mb-5">
              AI Class Probabilities
            </h4>

            <div className="space-y-5">

              {/* Artificial */}
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="font-medium text-slate-700">
                    Artificial Ripening
                  </span>

                  <span className="font-mono font-semibold text-slate-800">
                    {probabilityPercent(
                      prediction.probabilities.ARTIFICIAL
                    )}
                  </span>
                </div>

                <div className="w-full bg-slate-100 rounded-full h-3">
                  <div
                    className="bg-rose-500 h-3 rounded-full transition-all duration-500"
                    style={{
                      width: `${prediction.probabilities.ARTIFICIAL * 100}%`
                    }}
                  />
                </div>
              </div>

              {/* Natural */}
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="font-medium text-slate-700">
                    Natural Ripening
                  </span>

                  <span className="font-mono font-semibold text-slate-800">
                    {probabilityPercent(
                      prediction.probabilities.NATURAL
                    )}
                  </span>
                </div>

                <div className="w-full bg-slate-100 rounded-full h-3">
                  <div
                    className="bg-emerald-500 h-3 rounded-full transition-all duration-500"
                    style={{
                      width: `${prediction.probabilities.NATURAL * 100}%`
                    }}
                  />
                </div>
              </div>

              {/* Unripe */}
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="font-medium text-slate-700">
                    Unripe
                  </span>

                  <span className="font-mono font-semibold text-slate-800">
                    {probabilityPercent(
                      prediction.probabilities.UNRIPED
                    )}
                  </span>
                </div>

                <div className="w-full bg-slate-100 rounded-full h-3">
                  <div
                    className="bg-sky-500 h-3 rounded-full transition-all duration-500"
                    style={{
                      width: `${prediction.probabilities.UNRIPED * 100}%`
                    }}
                  />
                </div>
              </div>

            </div>

            {/* Model Information */}
            <div className="mt-7 p-4 bg-slate-50 border border-slate-200 rounded-xl">

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

                <div>
                  <span className="text-[10px] text-slate-500">
                    Model
                  </span>

                  <div className="text-xs font-semibold text-slate-900 mt-1">
                    EfficientNet-B0
                  </div>
                </div>

                <div>
                  <span className="text-[10px] text-slate-500">
                    Input Size
                  </span>

                  <div className="text-xs font-semibold text-slate-900 mt-1">
                    224 × 224
                  </div>
                </div>

                <div>
                  <span className="text-[10px] text-slate-500">
                    Device
                  </span>

                  <div className="text-xs font-semibold text-slate-900 mt-1">
                    CPU
                  </div>
                </div>

              </div>

            </div>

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