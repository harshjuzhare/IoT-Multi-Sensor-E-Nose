import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Thermometer, 
  Droplets, 
  Wind, 
  Flame, 
  CheckCircle2, 
  AlertTriangle, 
  RefreshCw, 
  Settings, 
  Power,
  ShieldAlert,
  Radio
} from 'lucide-react';
import { api } from '../services/api';
import { Chamber, SensorNode, TelemetryPoint } from '../types';
import { TelemetryChart } from '../components/TelemetryChart';
import { LoadingState } from '../components/LoadingState';
import { ErrorState } from '../components/ErrorState';
import { Modal } from '../components/Modal';

export const LiveMonitoringPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [chambers, setChambers] = useState<Chamber[]>([]);
  const [sensors, setSensors] = useState<SensorNode[]>([]);
  const [selectedChamberId, setSelectedChamberId] = useState<string>('chamber-1');
  const [telemetry, setTelemetry] = useState<TelemetryPoint[]>([]);
  const [scrubberLoading, setScrubberLoading] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState<{ targetTemp: number; targetHumidity: number; targetEthyleneMax: number }>({
    targetTemp: 1.0,
    targetHumidity: 90,
    targetEthyleneMax: 0.5
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [chamberList, sensorList] = await Promise.all([
        api.getChambers(),
        api.getSensors()
      ]);
      setChambers(chamberList);
      setSensors(sensorList);
      if (chamberList.length > 0 && !selectedChamberId) {
        setSelectedChamberId(chamberList[0].id);
      }
      const teleData = await api.getTelemetry(selectedChamberId || chamberList[0]?.id);
      setTelemetry(teleData);
    } catch (err: any) {
      setError(err?.message || 'Failed to load telemetry monitors');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSelectChamber = async (id: string) => {
    setSelectedChamberId(id);
    const chamber = chambers.find((c) => c.id === id);
    if (chamber) {
      setEditForm({
        targetTemp: chamber.targetTemp,
        targetHumidity: chamber.targetHumidity,
        targetEthyleneMax: chamber.targetEthyleneMax
      });
    }
    const teleData = await api.getTelemetry(id);
    setTelemetry(teleData);
  };

  const handleToggleScrubber = async () => {
    if (!selectedChamberId) return;
    try {
      setScrubberLoading(true);
      const updated = await api.toggleScrubber(selectedChamberId);
      setChambers((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    } catch (err) {
      console.error(err);
    } finally {
      setScrubberLoading(false);
    }
  };

  const handleSaveChamberSettings = async () => {
    if (!selectedChamberId) return;
    try {
      const updated = await api.updateChamberSettings(selectedChamberId, editForm);
      setChambers((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      setEditModalOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <LoadingState message="Connecting to IoT chamber telemetry buses..." />;
  if (error) return <ErrorState message={error} onRetry={fetchData} />;

  const activeChamber = chambers.find((c) => c.id === selectedChamberId) || chambers[0];
  const chamberSensors = sensors.filter((s) => s.chamberId === selectedChamberId);

  return (
    <div id="live-monitoring-page" className="space-y-6">
      {/* Top Chamber Selector Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {chambers.map((chamber) => {
          const isSelected = chamber.id === selectedChamberId;
          const isAlert = chamber.status === 'Alert';
          const isWarning = chamber.status === 'Warning';

          return (
            <button
              key={chamber.id}
              id={`tab-chamber-${chamber.id}`}
              onClick={() => handleSelectChamber(chamber.id)}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border ${
                isSelected
                  ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${
                isAlert ? 'bg-rose-500 animate-ping' : isWarning ? 'bg-amber-500' : 'bg-emerald-500'
              }`} />
              <span>{chamber.name.split(' - ')[0]}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${
                isSelected 
                  ? 'bg-slate-800 text-slate-300' 
                  : 'bg-slate-100 text-slate-600'
              }`}>
                {chamber.currentTemp}°C
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Chamber Dashboard */}
      {activeChamber && (
        <div className="space-y-6">
          {/* Active Chamber Header Banner */}
          <div className="p-6 bg-white border border-slate-200/80 rounded-2xl shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-lg font-bold text-slate-900">{activeChamber.name}</h2>
                <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                  activeChamber.status === 'Normal' ? 'bg-emerald-100 text-emerald-800' :
                  activeChamber.status === 'Warning' ? 'bg-amber-100 text-amber-800' :
                  'bg-rose-100 text-rose-800'
                }`}>
                  {activeChamber.status}
                </span>
                <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded font-mono">
                  {activeChamber.mode}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {activeChamber.zone} • Capacity: {(activeChamber.currentLoadKg / 1000).toFixed(1)} / {(activeChamber.totalCapacityKg / 1000).toFixed(1)} Tonnes ({Math.round((activeChamber.currentLoadKg / activeChamber.totalCapacityKg) * 100)}% load)
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                id="btn-chamber-toggle-scrubber"
                onClick={handleToggleScrubber}
                disabled={scrubberLoading}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                  activeChamber.scrubberActive
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-300 hover:bg-emerald-100'
                    : 'bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200'
                }`}
              >
                <Power className={`w-3.5 h-3.5 ${activeChamber.scrubberActive ? 'text-emerald-600' : 'text-slate-400'}`} />
                <span>Ethylene Scrubber: {activeChamber.scrubberActive ? 'ACTIVE' : 'OFF'}</span>
              </button>

              <button
                id="btn-chamber-edit-settings"
                onClick={() => {
                  setEditForm({
                    targetTemp: activeChamber.targetTemp,
                    targetHumidity: activeChamber.targetHumidity,
                    targetEthyleneMax: activeChamber.targetEthyleneMax
                  });
                  setEditModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors shadow-xs"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Setpoints</span>
              </button>
            </div>
          </div>

          {/* Key Metric Gauges / Readings */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Temperature */}
            <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">Core Air Temp</span>
                <div className="p-2 rounded-xl bg-sky-50 text-sky-600">
                  <Thermometer className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-bold text-slate-900">{activeChamber.currentTemp}°C</span>
                <span className="text-xs text-slate-400">Target: {activeChamber.targetTemp}°C</span>
              </div>
              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">Delta Excursion</span>
                <span className={`font-semibold ${
                  Math.abs(activeChamber.currentTemp - activeChamber.targetTemp) > 1.0 ? 'text-rose-600' : 'text-emerald-600'
                }`}>
                  {(activeChamber.currentTemp - activeChamber.targetTemp > 0 ? '+' : '')}
                  {(activeChamber.currentTemp - activeChamber.targetTemp).toFixed(1)}°C
                </span>
              </div>
            </div>

            {/* Relative Humidity */}
            <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">Relative Humidity</span>
                <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
                  <Droplets className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-bold text-slate-900">{activeChamber.currentHumidity}%</span>
                <span className="text-xs text-slate-400">Target: {activeChamber.targetHumidity}%</span>
              </div>
              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">Moisture Balance</span>
                <span className="text-emerald-600 font-semibold">High Vapor Density</span>
              </div>
            </div>

            {/* Ethylene Gas */}
            <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">Ethylene Gas (C₂H₄)</span>
                <div className={`p-2 rounded-xl ${
                  activeChamber.ethylenePpm > activeChamber.targetEthyleneMax
                    ? 'bg-rose-50 text-rose-600'
                    : 'bg-amber-50 text-amber-600'
                }`}>
                  <Flame className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className={`text-3xl font-bold ${
                  activeChamber.ethylenePpm > activeChamber.targetEthyleneMax ? 'text-rose-600' : 'text-slate-900'
                }`}>
                  {activeChamber.ethylenePpm}
                </span>
                <span className="text-xs text-slate-400">ppm (Max {activeChamber.targetEthyleneMax})</span>
              </div>
              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">Ripening Stimulus</span>
                <span className={`font-semibold ${
                  activeChamber.ethylenePpm > activeChamber.targetEthyleneMax ? 'text-rose-600' : 'text-slate-600'
                }`}>
                  {activeChamber.ethylenePpm > activeChamber.targetEthyleneMax ? 'Threshold Exceeded' : 'Suppressed'}
                </span>
              </div>
            </div>

            {/* Atmospheric Gas / CO2 */}
            <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">Atmosphere CO₂ / O₂</span>
                <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
                  <Wind className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-bold text-slate-900">{activeChamber.co2Ppm}</span>
                <span className="text-xs text-slate-400">ppm CO₂</span>
              </div>
              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">O₂ Concentration</span>
                <span className="font-semibold text-slate-800">{activeChamber.o2Percentage}% O₂</span>
              </div>
            </div>
          </div>

          {/* Telemetry Chart for selected chamber */}
          <TelemetryChart
            data={telemetry}
            title={`${activeChamber.name} - Environmental Telemetry`}
          />

          {/* Connected Sensor Nodes in this Chamber */}
          <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="text-sm font-semibold text-slate-900">
                  Hardware Sensor Nodes ({chamberSensors.length} in this chamber)
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  BLE & LoRaWAN pallet probes broadcasting real-time multi-gas data
                </p>
              </div>
              <span className="text-xs text-slate-400 font-mono">Channel 915 MHz</span>
            </div>

            {chamberSensors.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500 bg-slate-50 rounded-xl">
                No individual sensor nodes assigned directly to this chamber.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {chamberSensors.map((node) => (
                  <div
                    key={node.id}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <div className="p-2 rounded-lg bg-white border border-slate-200 text-slate-700 shadow-2xs">
                          <Radio className="w-4 h-4 text-emerald-600" />
                        </div>
                        <div>
                          <div className="font-semibold text-xs text-slate-900">{node.code}</div>
                          <div className="text-[11px] text-slate-500">{node.binLocation}</div>
                        </div>
                      </div>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        node.status === 'online' ? 'bg-emerald-100 text-emerald-800' :
                        node.status === 'warning' ? 'bg-amber-100 text-amber-800' :
                        'bg-rose-100 text-rose-800'
                      }`}>
                        {node.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-slate-200/60 text-xs">
                      <div>
                        <span className="text-[10px] text-slate-400">Node Temp</span>
                        <div className="font-semibold text-slate-800">{node.tempC}°C</div>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400">Node RH</span>
                        <div className="font-semibold text-slate-800">{node.humidityPct}%</div>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400">Battery</span>
                        <div className="font-semibold text-slate-800">{node.batteryPct}%</div>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400">Signal</span>
                        <div className="font-semibold text-slate-800">{node.signalDbm} dBm</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Edit Chamber Settings Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title={`Configure Setpoints: ${activeChamber?.name}`}
        subtitle="Update environmental regulation limits and ethylene thresholds"
      >
        <div className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-700 font-semibold mb-1">Target Temperature (°C)</label>
            <input
              type="number"
              step="0.1"
              value={editForm.targetTemp}
              onChange={(e) => setEditForm({ ...editForm, targetTemp: parseFloat(e.target.value) || 0 })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            />
            <p className="text-[11px] text-slate-400 mt-1">Recommended for this zone: 0.5°C to 2.0°C</p>
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1">Target Relative Humidity (% RH)</label>
            <input
              type="number"
              step="1"
              value={editForm.targetHumidity}
              onChange={(e) => setEditForm({ ...editForm, targetHumidity: parseFloat(e.target.value) || 0 })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1">Maximum Ethylene Alarm Threshold (ppm)</label>
            <input
              type="number"
              step="0.05"
              value={editForm.targetEthyleneMax}
              onChange={(e) => setEditForm({ ...editForm, targetEthyleneMax: parseFloat(e.target.value) || 0 })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            />
            <p className="text-[11px] text-slate-400 mt-1">Triggers automated scrubber purge when exceeded</p>
          </div>

          <div className="pt-4 flex justify-end gap-2 border-t border-slate-100">
            <button
              onClick={() => setEditModalOpen(false)}
              className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveChamberSettings}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
            >
              Save Parameters
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
