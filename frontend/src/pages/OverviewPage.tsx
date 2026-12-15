import React, { useEffect, useState } from 'react';
import { 
  Boxes, 
  Sparkles, 
  ThermometerSnowflake, 
  AlertTriangle, 
  ArrowUpRight, 
  CheckCircle2, 
  Clock, 
  ChevronRight,
  TrendingDown,
  Wind
} from 'lucide-react';
import { api } from '../services/api';
import { Batch, Chamber, QualityAlert, TelemetryPoint, RipenessStage } from '../types';
import { StatCard } from '../components/StatCard';
import { TelemetryChart } from '../components/TelemetryChart';
import { RipenessGauge } from '../components/RipenessGauge';
import { LoadingState } from '../components/LoadingState';
import { ErrorState } from '../components/ErrorState';
import { PageId } from '../components/Sidebar';

interface OverviewPageProps {
  onNavigate: (page: PageId) => void;
  onOpenScanModal: () => void;
  onOpenAddBatchModal: () => void;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({
  onNavigate,
  onOpenScanModal,
  onOpenAddBatchModal
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<any>(null);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [chambers, setChambers] = useState<Chamber[]>([]);
  const [alerts, setAlerts] = useState<QualityAlert[]>([]);
  const [telemetry, setTelemetry] = useState<TelemetryPoint[]>([]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [overviewStats, batchList, chamberList, alertList, telemetryPoints] = await Promise.all([
        api.getOverviewStats(),
        api.getBatches(),
        api.getChambers(),
        api.getAlerts(),
        api.getTelemetry()
      ]);
      setStats(overviewStats);
      setBatches(batchList);
      setChambers(chamberList);
      setAlerts(alertList);
      setTelemetry(telemetryPoints);
    } catch (err: any) {
      setError(err?.message || 'Failed to load facility overview data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAcknowledge = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await api.acknowledgeAlert(id);
      setAlerts((prev) =>
        prev.map((a) => (a.id === id ? { ...a, acknowledged: true } : a))
      );
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <LoadingState message="Fetching live cold facility parameters..." />;
  if (error) return <ErrorState message={error} onRetry={loadData} />;

  const unacknowledgedAlerts = alerts.filter((a) => !a.acknowledged && !a.resolved);

  return (
    <div id="overview-page-root" className="space-y-6">
      {/* Critical Alert Warning Banner if unacknowledged critical exists */}
      {unacknowledgedAlerts.some((a) => a.severity === 'critical') && (
        <div id="banner-critical-alert" className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-rose-900 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-rose-100 rounded-xl text-rose-600 shrink-0">
              <AlertTriangle className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h4 className="text-sm font-bold">Urgent Cold Chamber Anomaly</h4>
              <p className="text-xs text-rose-700 mt-0.5">
                Chamber 6 ethylene surge detected (0.95 ppm). Risk of accelerated senescence.
              </p>
            </div>
          </div>
          <button
            id="btn-banner-view-alerts"
            onClick={() => onNavigate('alerts')}
            className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-rose-600 text-white hover:bg-rose-700 transition-colors shrink-0 shadow-2xs self-start sm:self-auto"
          >
            Review & Resolve
          </button>
        </div>
      )}

      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          id="stat-card-batches"
          title="Active Inventory"
          value={`${stats?.totalVolumeTonnes || '142.0'} T`}
          subtitle={`${stats?.totalBatches || 0} trackable batches`}
          icon={<Boxes className="w-5 h-5" />}
          accentColor="emerald"
          trend={{ value: '+4.2%', isPositive: true, label: 'this week' }}
          onClick={() => onNavigate('batches')}
        />
        <StatCard
          id="stat-card-quality"
          title="Quality Grade Index"
          value={`${stats?.avgQualityScore || 94}%`}
          subtitle="Grade A & Premium standard"
          icon={<Sparkles className="w-5 h-5" />}
          accentColor="amber"
          trend={{ value: '+1.8%', isPositive: true, label: 'vs benchmark' }}
          onClick={() => onNavigate('ripeness-assessment')}
        />
        <StatCard
          id="stat-card-chambers"
          title="Cold Chambers Integrity"
          value={`${stats?.chambersNormal || 5}/${stats?.totalChambers || 6}`}
          subtitle="Chamber 6 ULO in Alert"
          icon={<ThermometerSnowflake className="w-5 h-5" />}
          accentColor="blue"
          onClick={() => onNavigate('cold-storage')}
        />
        <StatCard
          id="stat-card-alerts"
          title="Active Quality Alarms"
          value={stats?.activeAlertsCount || 0}
          subtitle={`${stats?.criticalAlertsCount || 0} critical priority`}
          icon={<AlertTriangle className="w-5 h-5" />}
          accentColor="rose"
          onClick={() => onNavigate('alerts')}
        />
      </div>

      {/* Main Row: Chambers Snapshot & Telemetry Graph */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: 6 Chambers Live Conditions */}
        <div className="lg:col-span-1 space-y-4">
          <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Cold Chamber Status</h3>
                <p className="text-xs text-slate-500 mt-0.5">Live setpoint tracking across 6 rooms</p>
              </div>
              <button
                id="btn-overview-all-chambers"
                onClick={() => onNavigate('cold-storage')}
                className="text-xs font-medium text-emerald-600 hover:text-emerald-700 flex items-center gap-0.5"
              >
                All <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2.5">
              {chambers.map((chamber) => {
                const isNormal = chamber.status === 'Normal';
                const isWarning = chamber.status === 'Warning';
                return (
                  <div
                    key={chamber.id}
                    id={`overview-chamber-row-${chamber.id}`}
                    onClick={() => onNavigate('cold-storage')}
                    className="p-3 rounded-xl border border-slate-100 hover:border-slate-300 hover:bg-slate-50/80 transition-all cursor-pointer flex items-center justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${
                          isNormal ? 'bg-emerald-500' : isWarning ? 'bg-amber-500' : 'bg-rose-500 animate-ping'
                        }`} />
                        <h4 className="text-xs font-semibold text-slate-800">{chamber.name}</h4>
                      </div>
                      <div className="flex items-center gap-3 mt-1.5 text-[11px] text-slate-500">
                        <span>Temp: <strong className="text-slate-700">{chamber.currentTemp}°C</strong></span>
                        <span>RH: <strong className="text-slate-700">{chamber.currentHumidity}%</strong></span>
                        <span>C₂H₄: <strong className={chamber.ethylenePpm > chamber.targetEthyleneMax ? 'text-rose-600' : 'text-slate-700'}>{chamber.ethylenePpm} ppm</strong></span>
                      </div>
                    </div>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      isNormal ? 'bg-emerald-100 text-emerald-800' : isWarning ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                    }`}>
                      {chamber.status}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick AI Ripeness Scan Promo Card */}
          <div className="p-5 bg-gradient-to-br from-emerald-900 to-teal-950 text-white rounded-2xl shadow-sm relative overflow-hidden">
            <div className="relative z-10">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                Optical NIR Spectrometry
              </div>
              <h4 className="text-base font-bold text-white mb-1.5">
                Instant Fruit Ripeness Analysis
              </h4>
              <p className="text-xs text-emerald-100/80 mb-4 leading-relaxed">
                Scan sample fruits to estimate sugar Brix, peel firmness, and shelf-life prediction within seconds.
              </p>
              <button
                id="btn-overview-trigger-scan"
                onClick={onOpenScanModal}
                className="w-full py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs rounded-xl transition-all shadow-md flex items-center justify-center gap-2"
              >
                Launch AI Scanner Tool <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Right: Telemetry Chart & Ripeness Distribution */}
        <div className="lg:col-span-2 space-y-6">
          <TelemetryChart
            data={telemetry}
            title="Chamber Environmental Telemetry (24-Hour Cycle)"
          />

          {/* Ripeness Stage Distribution Grid */}
          <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="text-sm font-semibold text-slate-900">Inventory Ripeness Stage Distribution</h4>
                <p className="text-xs text-slate-500 mt-0.5">Classification across {batches.length} tracked lots</p>
              </div>
              <button
                id="btn-overview-view-inventory"
                onClick={() => onNavigate('batches')}
                className="text-xs font-medium text-emerald-600 hover:text-emerald-700 flex items-center gap-0.5"
              >
                Inspect Inventory <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {[
                { stage: 'Unripe' as RipenessStage, count: stats?.stageCounts?.Unripe || 0, desc: 'Pre-climacteric' },
                { stage: 'Early Ripe' as RipenessStage, count: stats?.stageCounts?.['Early Ripe'] || 0, desc: 'Color transition' },
                { stage: 'Optimal' as RipenessStage, count: stats?.stageCounts?.Optimal || 0, desc: 'Peak retail ready' },
                { stage: 'Overripe' as RipenessStage, count: stats?.stageCounts?.Overripe || 0, desc: 'Urgent dispatch' },
                { stage: 'Spoiled' as RipenessStage, count: stats?.stageCounts?.Spoiled || 0, desc: 'Quarantined decay' },
              ].map((item) => (
                <div 
                  key={item.stage}
                  className="p-3 rounded-xl bg-slate-50/70 border border-slate-100 flex flex-col items-center text-center"
                >
                  <RipenessGauge
                    score={item.stage === 'Optimal' ? 88 : item.stage === 'Overripe' ? 95 : item.stage === 'Spoiled' ? 100 : item.stage === 'Early Ripe' ? 60 : 25}
                    stage={item.stage}
                    size="sm"
                    showDetails={false}
                  />
                  <div className="mt-2">
                    <span className="text-lg font-bold text-slate-900 leading-none">{item.count}</span>
                    <p className="text-[11px] font-semibold text-slate-700 mt-0.5">{item.stage}</p>
                    <span className="text-[10px] text-slate-400">{item.desc}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Batches & Recent Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Batches Table */}
        <div className="lg:col-span-2 p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-sm font-semibold text-slate-900">Recent Batches & Freshness Status</h4>
              <p className="text-xs text-slate-500 mt-0.5">Real-time Brix, firmness and predicted shelf-life</p>
            </div>
            <button
              id="btn-overview-manage-batches"
              onClick={() => onNavigate('batches')}
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
            >
              Full Inventory Table <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider border-y border-slate-100">
                <tr>
                  <th className="py-2.5 px-3">Batch / Variety</th>
                  <th className="py-2.5 px-3">Fruit Type</th>
                  <th className="py-2.5 px-3">Storage Bin</th>
                  <th className="py-2.5 px-3">Ripeness Stage</th>
                  <th className="py-2.5 px-3">Brix (°Bx)</th>
                  <th className="py-2.5 px-3">Shelf Life</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {batches.slice(0, 5).map((batch) => (
                  <tr key={batch.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3">
                      <div className="font-semibold text-slate-900">{batch.batchNumber}</div>
                      <div className="text-[11px] text-slate-500">{batch.variety}</div>
                    </td>
                    <td className="py-3 px-3 font-medium text-slate-700">{batch.fruitType}</td>
                    <td className="py-3 px-3">
                      <span className="font-mono text-[11px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded">
                        {batch.storageBin}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        batch.ripenessStage === 'Optimal' ? 'bg-amber-100 text-amber-800' :
                        batch.ripenessStage === 'Early Ripe' ? 'bg-emerald-100 text-emerald-800' :
                        batch.ripenessStage === 'Unripe' ? 'bg-sky-100 text-sky-800' :
                        batch.ripenessStage === 'Overripe' ? 'bg-orange-100 text-orange-800' :
                        'bg-rose-100 text-rose-800'
                      }`}>
                        {batch.ripenessStage}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono font-medium text-slate-800">
                      {batch.brixScore}°Bx
                    </td>
                    <td className="py-3 px-3">
                      <span className={`font-semibold ${
                        batch.predictedShelfLifeDays <= 3 ? 'text-rose-600' :
                        batch.predictedShelfLifeDays <= 7 ? 'text-amber-600' :
                        'text-emerald-600'
                      }`}>
                        {batch.predictedShelfLifeDays} days
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        onClick={() => onNavigate('batches')}
                        className="text-xs text-slate-500 hover:text-emerald-600 font-medium"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Alerts Feed */}
        <div className="lg:col-span-1 p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="text-sm font-semibold text-slate-900">Recent Quality Alerts</h4>
                <p className="text-xs text-slate-500 mt-0.5">Sensor & threshold alerts</p>
              </div>
              <button
                id="btn-overview-all-alerts"
                onClick={() => onNavigate('alerts')}
                className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-0.5"
              >
                All <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {alerts.slice(0, 4).map((alert) => (
                <div
                  key={alert.id}
                  className={`p-3 rounded-xl border transition-colors ${
                    alert.severity === 'critical'
                      ? 'bg-rose-50/50 border-rose-200'
                      : alert.severity === 'warning'
                      ? 'bg-amber-50/50 border-amber-200'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <AlertTriangle className={`w-3.5 h-3.5 ${
                        alert.severity === 'critical' ? 'text-rose-600' :
                        alert.severity === 'warning' ? 'text-amber-600' : 'text-slate-500'
                      }`} />
                      <span className="text-xs font-semibold text-slate-900 truncate">
                        {alert.title}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 shrink-0">{alert.timestamp}</span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                    {alert.message}
                  </p>
                  <div className="mt-2 pt-2 border-t border-slate-200/50 flex items-center justify-between text-[11px]">
                    <span className="text-slate-500 font-mono text-[10px]">
                      {alert.chamberName || 'General Facility'}
                    </span>
                    {!alert.acknowledged && !alert.resolved && (
                      <button
                        onClick={(e) => handleAcknowledge(alert.id, e)}
                        className="text-emerald-700 hover:text-emerald-800 font-semibold"
                      >
                        Acknowledge
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            id="btn-overview-dispatch-schedule"
            onClick={() => onNavigate('shelf-life')}
            className="w-full mt-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5"
          >
            <Clock className="w-3.5 h-3.5" /> View Priority Dispatch Queue
          </button>
        </div>
      </div>
    </div>
  );
};
