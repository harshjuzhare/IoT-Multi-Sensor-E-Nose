import React, { useState, useEffect } from 'react';
import { 
  ThermometerSnowflake, 
  Wind, 
  Droplets, 
  Flame, 
  Power, 
  Settings, 
  CheckCircle2, 
  AlertTriangle, 
  Sliders, 
  Boxes,
  Layers,
  ArrowRight,
  Cpu
} from 'lucide-react';
import { api } from '../services/api';
import { Chamber, Batch } from '../types';
import { LoadingState } from '../components/LoadingState';
import { Modal } from '../components/Modal';

export const ColdStoragePage: React.FC = () => {
  const [chambers, setChambers] = useState<Chamber[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedChamber, setSelectedChamber] = useState<Chamber | null>(null);
  const [scrubberLoading, setScrubberLoading] = useState<string | null>(null);

  // Atmosphere Simulator State
  const [simTemp, setSimTemp] = useState<number>(1.0);
  const [simO2, setSimO2] = useState<number>(1.5);
  const [simCO2, setSimCO2] = useState<number>(1200);

  const loadData = async () => {
    try {
      setLoading(true);
      const [chamberList, batchList] = await Promise.all([
        api.getChambers(),
        api.getBatches()
      ]);
      setChambers(chamberList);
      setBatches(batchList);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleScrubber = async (chamberId: string) => {
    try {
      setScrubberLoading(chamberId);
      const updated = await api.toggleScrubber(chamberId);
      setChambers((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    } catch (err) {
      console.error(err);
    } finally {
      setScrubberLoading(null);
    }
  };

  // Calculate simulated shelf-life extension factor
  const calculateExtensionMultiplier = () => {
    // Standard baseline at 4°C, 21% O2 is 1.0
    // Lower O2 (< 2%) extends life up to 2.4x
    // Ideal temp (0.5 - 1.5°C) extends life 1.8x
    const o2Factor = simO2 < 2.5 ? 1.8 - (simO2 * 0.2) : 1.0;
    const tempFactor = simTemp <= 1.5 ? 1.6 : Math.max(0.6, 2.0 - simTemp * 0.2);
    return Number((o2Factor * tempFactor).toFixed(2));
  };

  if (loading) return <LoadingState message="Loading cold storage facility matrix..." />;

  return (
    <div id="cold-storage-page" className="space-y-6">
      {/* Overview Banner */}
      <div className="p-6 bg-white border border-slate-200/80 rounded-2xl shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 uppercase tracking-wider">
            <ThermometerSnowflake className="w-4 h-4" />
            <span>Industrial Cold Chain Matrix</span>
          </div>
          <h2 className="text-lg font-bold text-slate-900 mt-1">
            Cold Storage Chambers & Controlled Atmosphere (CA)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Ultra-Low Oxygen (ULO) regulation, dynamic ethylene scrubbers, and air recirculation control
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs">
            <span className="text-slate-400 block text-[10px]">Total Monitored Volume</span>
            <span className="font-bold text-slate-800">225 Tonnes Capacity</span>
          </div>
          <div className="px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-xl text-xs">
            <span className="text-emerald-700 block text-[10px]">Active Rooms</span>
            <span className="font-bold text-emerald-800">6 / 6 Operational</span>
          </div>
        </div>
      </div>

      {/* Chamber Grid (6 Rooms) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {chambers.map((chamber) => {
          const roomBatches = batches.filter((b) => b.chamberId === chamber.id);
          const isScrubbing = scrubberLoading === chamber.id;
          const isAlert = chamber.status === 'Alert';
          const isWarning = chamber.status === 'Warning';

          return (
            <div
              key={chamber.id}
              id={`chamber-card-${chamber.id}`}
              className={`p-5 bg-white border rounded-2xl shadow-xs transition-all flex flex-col justify-between ${
                isAlert ? 'border-rose-300 ring-1 ring-rose-100' :
                isWarning ? 'border-amber-300 ring-1 ring-amber-100' :
                'border-slate-200/80 hover:border-slate-300'
              }`}
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between pb-3 border-b border-slate-100">
                  <div>
                    <h3 className="font-bold text-sm text-slate-900">{chamber.name}</h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">{chamber.zone}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    isAlert ? 'bg-rose-100 text-rose-800' :
                    isWarning ? 'bg-amber-100 text-amber-800' :
                    'bg-emerald-100 text-emerald-800'
                  }`}>
                    {chamber.status}
                  </span>
                </div>

                {/* Mode Tag */}
                <div className="mt-2.5 flex items-center justify-between">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold">
                    {chamber.mode}
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Load: {Math.round((chamber.currentLoadKg / chamber.totalCapacityKg) * 100)}%
                  </span>
                </div>

                {/* Environmental Dials Grid */}
                <div className="grid grid-cols-2 gap-2 mt-4 text-xs">
                  <div className="p-2.5 bg-slate-50 rounded-xl">
                    <span className="text-[10px] text-slate-400 font-medium">Temperature</span>
                    <div className="text-base font-bold text-slate-900 mt-0.5">{chamber.currentTemp}°C</div>
                    <span className="text-[10px] text-slate-500">Target: {chamber.targetTemp}°C</span>
                  </div>

                  <div className="p-2.5 bg-slate-50 rounded-xl">
                    <span className="text-[10px] text-slate-400 font-medium">Relative Humidity</span>
                    <div className="text-base font-bold text-slate-900 mt-0.5">{chamber.currentHumidity}%</div>
                    <span className="text-[10px] text-slate-500">Target: {chamber.targetHumidity}%</span>
                  </div>

                  <div className="p-2.5 bg-slate-50 rounded-xl">
                    <span className="text-[10px] text-slate-400 font-medium">Ethylene (C₂H₄)</span>
                    <div className={`text-base font-bold mt-0.5 ${
                      chamber.ethylenePpm > chamber.targetEthyleneMax ? 'text-rose-600' : 'text-slate-900'
                    }`}>
                      {chamber.ethylenePpm} ppm
                    </div>
                    <span className="text-[10px] text-slate-500">Max: {chamber.targetEthyleneMax}</span>
                  </div>

                  <div className="p-2.5 bg-slate-50 rounded-xl">
                    <span className="text-[10px] text-slate-400 font-medium">Atmosphere</span>
                    <div className="text-base font-bold text-slate-900 mt-0.5">{chamber.o2Percentage}% O₂</div>
                    <span className="text-[10px] text-slate-500">{chamber.co2Ppm} ppm CO₂</span>
                  </div>
                </div>

                {/* Stored Batches Mini Bar */}
                <div className="mt-4 pt-3 border-t border-slate-100">
                  <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1.5">
                    <span>Active Lots ({roomBatches.length})</span>
                    <span>{(chamber.currentLoadKg / 1000).toFixed(1)} Tonnes</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {roomBatches.map((b) => (
                      <span
                        key={b.id}
                        className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-700"
                      >
                        {b.batchNumber} ({b.variety.split(' ')[0]})
                      </span>
                    ))}
                    {roomBatches.length === 0 && (
                      <span className="text-[10px] text-slate-400 italic">No batches registered</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  id={`btn-toggle-scrubber-${chamber.id}`}
                  onClick={() => handleToggleScrubber(chamber.id)}
                  disabled={isScrubbing}
                  className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                    chamber.scrubberActive
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <Power className="w-3.5 h-3.5" />
                  <span>Scrubber {chamber.scrubberActive ? 'Active' : 'Off'}</span>
                </button>

                <button
                  onClick={() => setSelectedChamber(chamber)}
                  className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors border border-slate-200"
                  title="Chamber Telemetry Details"
                >
                  <Sliders className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Controlled Atmosphere Preservation Simulator */}
      <div className="p-6 bg-gradient-to-br from-slate-900 to-slate-950 text-white rounded-2xl shadow-md space-y-6">
        <div>
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold uppercase tracking-wider">
            <Cpu className="w-4 h-4" />
            <span>Interactive Atmosphere Simulation Engine</span>
          </div>
          <h3 className="text-base font-bold text-white mt-1">
            Shelf-Life Multiplier & Low-Oxygen Storage Simulator
          </h3>
          <p className="text-xs text-slate-300 mt-0.5">
            Test how adjusting temperature and O₂/CO₂ partial pressures impacts respiration rates and prolongs post-harvest dormancy
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Slider 1: Temperature */}
          <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700">
            <div className="flex justify-between text-xs font-medium text-slate-300 mb-2">
              <span>Simulated Temperature</span>
              <span className="font-mono text-emerald-400 font-bold">{simTemp}°C</span>
            </div>
            <input
              type="range"
              min="0.0"
              max="10.0"
              step="0.5"
              value={simTemp}
              onChange={(e) => setSimTemp(parseFloat(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 mt-1">
              <span>0.0°C (Cold Storage)</span>
              <span>10.0°C (Ambient Intake)</span>
            </div>
          </div>

          {/* Slider 2: O2 Concentration */}
          <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700">
            <div className="flex justify-between text-xs font-medium text-slate-300 mb-2">
              <span>Oxygen Concentration (O₂)</span>
              <span className="font-mono text-emerald-400 font-bold">{simO2}%</span>
            </div>
            <input
              type="range"
              min="0.8"
              max="21.0"
              step="0.2"
              value={simO2}
              onChange={(e) => setSimO2(parseFloat(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 mt-1">
              <span>0.8% (Ultra-Low O₂)</span>
              <span>21.0% (Atmospheric Air)</span>
            </div>
          </div>

          {/* Result Card */}
          <div className="p-4 rounded-xl bg-emerald-950/70 border border-emerald-800 flex flex-col justify-between">
            <div>
              <span className="text-[10px] font-semibold text-emerald-400 uppercase tracking-wider">
                Predicted Longevity Impact
              </span>
              <div className="text-3xl font-extrabold text-white mt-1">
                {calculateExtensionMultiplier()}x
              </div>
              <p className="text-xs text-emerald-200 mt-1">
                Shelf-life extension compared to standard ambient air refrigeration
              </p>
            </div>
            <span className="text-[11px] text-emerald-300 font-medium mt-3 block">
              {simO2 < 2.0 && simTemp < 2.0
                ? '✓ Optimal Ultra-Low Oxygen (ULO) Dormancy Achieved'
                : '⚠ Standard respiration rate active'}
            </span>
          </div>
        </div>
      </div>

      {/* Chamber Inspection Modal */}
      {selectedChamber && (
        <Modal
          isOpen={!!selectedChamber}
          onClose={() => setSelectedChamber(null)}
          title={`Detailed Telemetry: ${selectedChamber.name}`}
          subtitle={`${selectedChamber.zone} • ${selectedChamber.mode}`}
        >
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-slate-50 rounded-xl">
                <span className="text-slate-400 text-[10px]">Air Circulation Rate</span>
                <p className="text-sm font-bold text-slate-900 mt-0.5">{selectedChamber.airFlowCfm} CFM</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl">
                <span className="text-slate-400 text-[10px]">Gas Scrubbing Engine</span>
                <p className="text-sm font-bold text-emerald-700 mt-0.5">
                  {selectedChamber.scrubberActive ? 'Active Continuous Cycle' : 'Standby Mode'}
                </p>
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Current Temperature:</span>
                <span className="font-bold text-slate-800">{selectedChamber.currentTemp}°C</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Current Humidity:</span>
                <span className="font-bold text-slate-800">{selectedChamber.currentHumidity}% RH</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Ethylene Concentration:</span>
                <span className="font-bold text-slate-800">{selectedChamber.ethylenePpm} ppm</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Carbon Dioxide:</span>
                <span className="font-bold text-slate-800">{selectedChamber.co2Ppm} ppm</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Oxygen (O₂):</span>
                <span className="font-bold text-slate-800">{selectedChamber.o2Percentage}%</span>
              </div>
            </div>

            <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
              <button
                onClick={() => setSelectedChamber(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white font-semibold"
              >
                Done
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
