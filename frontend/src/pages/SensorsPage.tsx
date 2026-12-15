import React, { useState, useEffect } from 'react';
import { 
  Radio, 
  Wifi, 
  Battery, 
  BatteryCharging, 
  BatteryLow, 
  RefreshCw, 
  Cpu, 
  CheckCircle2, 
  AlertTriangle, 
  Sliders, 
  Search,
  Zap
} from 'lucide-react';
import { api } from '../services/api';
import { SensorNode } from '../types';
import { LoadingState } from '../components/LoadingState';
import { EmptyState } from '../components/EmptyState';

export const SensorsPage: React.FC = () => {
  const [sensors, setSensors] = useState<SensorNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [pingingId, setPingingId] = useState<string | null>(null);
  const [calibratingId, setCalibratingId] = useState<string | null>(null);
  const [pingResult, setPingResult] = useState<{ id: string; latency: number } | null>(null);

  const loadSensors = async () => {
    try {
      setLoading(true);
      const data = await api.getSensors();
      setSensors(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSensors();
  }, []);

  const handlePing = async (id: string) => {
    try {
      setPingingId(id);
      const res = await api.pingSensor(id);
      setPingResult({ id, latency: res.latencyMs });
      // Update sensor lastPing
      setSensors((prev) =>
        prev.map((s) => (s.id === id ? { ...s, lastPing: 'Just now', status: 'online' } : s))
      );
      setTimeout(() => setPingResult(null), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setPingingId(null);
    }
  };

  const handleCalibrate = async (id: string) => {
    try {
      setCalibratingId(id);
      const updated = await api.calibrateSensor(id);
      setSensors((prev) => prev.map((s) => (s.id === id ? updated : s)));
    } catch (err) {
      console.error(err);
    } finally {
      setCalibratingId(null);
    }
  };

  const filteredSensors = sensors.filter((s) => {
    const matchesStatus = statusFilter === 'all' || s.status === statusFilter;
    const q = search.toLowerCase();
    const matchesSearch =
      s.code.toLowerCase().includes(q) ||
      s.name.toLowerCase().includes(q) ||
      s.chamberName.toLowerCase().includes(q) ||
      s.binLocation.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const onlineCount = sensors.filter((s) => s.status === 'online').length;
  const warningCount = sensors.filter((s) => s.status === 'warning').length;
  const offlineCount = sensors.filter((s) => s.status === 'offline').length;

  if (loading) return <LoadingState message="Polling BLE & LoRaWAN hardware mesh network..." />;

  return (
    <div id="sensors-page" className="space-y-6">
      {/* Fleet Top Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Fleet Active Nodes</span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <Radio className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-1">{sensors.length} Nodes</div>
          <span className="text-xs text-emerald-600 font-medium mt-1 block">
            {onlineCount} Broadcasting nominal
          </span>
        </div>

        <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Signal Gateway</span>
            <div className="p-2 rounded-xl bg-sky-50 text-sky-600">
              <Wifi className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-1">-64 dBm</div>
          <span className="text-xs text-slate-400 mt-1 block">Average LoRaWAN RSSI</span>
        </div>

        <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Low Battery Flag</span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
              <BatteryLow className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-amber-600 mt-1">{warningCount} Nodes</div>
          <span className="text-xs text-slate-400 mt-1 block">&lt; 20% cell charge</span>
        </div>

        <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Offline Dropout</span>
            <div className="p-2 rounded-xl bg-rose-50 text-rose-600">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-rose-600 mt-1">{offlineCount} Node</div>
          <span className="text-xs text-slate-400 mt-1 block">Requires gateway inspect</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 bg-white border border-slate-200/80 rounded-2xl shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Status Filters */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: 'all', label: `All (${sensors.length})` },
            { id: 'online', label: `Online (${onlineCount})` },
            { id: 'warning', label: `Attention (${warningCount})` },
            { id: 'offline', label: `Offline (${offlineCount})` },
            { id: 'calibrating', label: 'Calibrating' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                statusFilter === tab.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search node ID, chamber, rack..."
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
          />
        </div>
      </div>

      {/* Sensor Hardware Grid */}
      {filteredSensors.length === 0 ? (
        <EmptyState
          title="No Hardware Nodes Found"
          description="Try adjusting your status filter or search parameters."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredSensors.map((node) => {
            const isOnline = node.status === 'online';
            const isWarning = node.status === 'warning';
            const isOffline = node.status === 'offline';
            const isCalibrating = node.status === 'calibrating';
            const isPinging = pingingId === node.id;
            const hasPingSuccess = pingResult?.id === node.id;

            return (
              <div
                key={node.id}
                className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs flex flex-col justify-between hover:shadow-md transition-all"
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 rounded-xl bg-slate-100 text-slate-700">
                        <Cpu className="w-4 h-4 text-emerald-600" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-900">{node.code}</h4>
                        <p className="text-[11px] text-slate-500 font-medium truncate max-w-[160px]">
                          {node.name}
                        </p>
                      </div>
                    </div>

                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      isOnline ? 'bg-emerald-100 text-emerald-800' :
                      isWarning ? 'bg-amber-100 text-amber-800' :
                      isCalibrating ? 'bg-sky-100 text-sky-800' :
                      'bg-rose-100 text-rose-800'
                    }`}>
                      {node.status}
                    </span>
                  </div>

                  {/* Location & Firmware */}
                  <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                    <span className="font-medium text-slate-700 truncate max-w-[180px]">
                      {node.chamberName.split(' - ')[0]}
                    </span>
                    <span className="font-mono text-[10px] bg-slate-100 px-1.5 py-0.5 rounded">
                      {node.firmware}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{node.binLocation}</div>

                  {/* Telemetry Snapshot */}
                  <div className="grid grid-cols-3 gap-2 mt-4 p-2.5 rounded-xl bg-slate-50 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400">Temp</span>
                      <div className="font-bold text-slate-900 mt-0.5">{node.tempC}°C</div>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400">Humidity</span>
                      <div className="font-bold text-slate-900 mt-0.5">{node.humidityPct}%</div>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400">Ethylene</span>
                      <div className="font-bold text-slate-900 mt-0.5">{node.ethylenePpm} ppm</div>
                    </div>
                  </div>

                  {/* Battery & Signal Bar */}
                  <div className="mt-4 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 flex items-center gap-1.5 text-[11px]">
                        <Battery className={`w-3.5 h-3.5 ${node.batteryPct < 20 ? 'text-rose-500' : 'text-slate-500'}`} />
                        Battery Level
                      </span>
                      <span className="font-mono font-bold text-slate-800">{node.batteryPct}%</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 flex items-center gap-1.5 text-[11px]">
                        <Wifi className="w-3.5 h-3.5 text-slate-500" />
                        LoRa RSSI Signal
                      </span>
                      <span className="font-mono font-medium text-slate-700">{node.signalDbm} dBm</span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                      <span>Last Heartbeat:</span>
                      <span className="font-medium text-slate-600">{node.lastPing}</span>
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    onClick={() => handlePing(node.id)}
                    disabled={isPinging}
                    className="flex-1 py-1.5 px-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5"
                  >
                    <RefreshCw className={`w-3 h-3 ${isPinging ? 'animate-spin text-emerald-600' : ''}`} />
                    <span>
                      {hasPingSuccess
                        ? `Pong (${pingResult?.latency}ms)`
                        : isPinging
                        ? 'Pinging...'
                        : 'Ping Node'}
                    </span>
                  </button>

                  <button
                    onClick={() => handleCalibrate(node.id)}
                    disabled={calibratingId === node.id}
                    className="py-1.5 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold text-xs rounded-xl transition-colors flex items-center gap-1 border border-emerald-200/70"
                  >
                    <Zap className="w-3 h-3" />
                    <span>Calibrate</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
