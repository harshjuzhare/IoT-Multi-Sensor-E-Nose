import React, { useState, useEffect } from 'react';
import { 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  ShieldAlert, 
  Filter, 
  Check, 
  AlertCircle, 
  Search, 
  FileCheck,
  Info
} from 'lucide-react';
import { api } from '../services/api';
import { QualityAlert, AlertSeverity } from '../types';
import { LoadingState } from '../components/LoadingState';
import { EmptyState } from '../components/EmptyState';
import { Modal } from '../components/Modal';

export const AlertsPage: React.FC = () => {
  const [alerts, setAlerts] = useState<QualityAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');
  const [search, setSearch] = useState('');
  
  // Resolve Modal
  const [resolvingAlert, setResolvingAlert] = useState<QualityAlert | null>(null);
  const [resolutionNote, setResolutionNote] = useState('');

  const loadAlerts = async () => {
    try {
      setLoading(true);
      const data = await api.getAlerts();
      setAlerts(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAlerts();
  }, []);

  const handleAcknowledge = async (id: string) => {
    try {
      const updated = await api.acknowledgeAlert(id);
      setAlerts((prev) => prev.map((a) => (a.id === id ? updated : a)));
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenResolve = (alert: QualityAlert) => {
    setResolvingAlert(alert);
    setResolutionNote('');
  };

  const handleConfirmResolve = async () => {
    if (!resolvingAlert) return;
    try {
      const updated = await api.resolveAlert(resolvingAlert.id, resolutionNote);
      setAlerts((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
      setResolvingAlert(null);
    } catch (err) {
      console.error(err);
    }
  };

  const filteredAlerts = alerts.filter((alert) => {
    const matchesSeverity = 
      selectedSeverity === 'all' ? true :
      selectedSeverity === 'unresolved' ? !alert.resolved :
      selectedSeverity === 'resolved' ? alert.resolved :
      alert.severity === selectedSeverity;

    const q = search.toLowerCase();
    const matchesSearch = 
      alert.title.toLowerCase().includes(q) ||
      alert.message.toLowerCase().includes(q) ||
      (alert.chamberName && alert.chamberName.toLowerCase().includes(q)) ||
      (alert.batchNumber && alert.batchNumber.toLowerCase().includes(q));

    return matchesSeverity && matchesSearch;
  });

  const criticalCount = alerts.filter((a) => a.severity === 'critical' && !a.resolved).length;
  const warningCount = alerts.filter((a) => a.severity === 'warning' && !a.resolved).length;
  const unresolvedCount = alerts.filter((a) => !a.resolved).length;

  if (loading) return <LoadingState message="Connecting to facility alarm stream..." />;

  return (
    <div id="alerts-page" className="space-y-6">
      {/* Top Header & Alarm KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Unresolved Alarms</span>
            <div className="p-2 rounded-xl bg-slate-100 text-slate-700">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-1">{unresolvedCount}</div>
          <span className="text-xs text-slate-400 mt-1 block">Requiring clearance</span>
        </div>

        <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Critical Priority</span>
            <div className="p-2 rounded-xl bg-rose-50 text-rose-600">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-rose-600 mt-1">{criticalCount}</div>
          <span className="text-xs text-slate-400 mt-1 block">Immediate gas/thermal excursion</span>
        </div>

        <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Warning Thresholds</span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-amber-600 mt-1">{warningCount}</div>
          <span className="text-xs text-slate-400 mt-1 block">Early warning indicators</span>
        </div>

        <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Average Resolution Time</span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-emerald-600 mt-1">18 mins</div>
          <span className="text-xs text-slate-400 mt-1 block">Facility MTTR this month</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 bg-white border border-slate-200/80 rounded-2xl shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Severity Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: 'all', label: 'All Alerts' },
            { id: 'unresolved', label: `Open (${unresolvedCount})` },
            { id: 'critical', label: `Critical (${criticalCount})` },
            { id: 'warning', label: 'Warning' },
            { id: 'resolved', label: 'Resolved' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedSeverity(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedSeverity === tab.id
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
            placeholder="Search alerts, rooms, lots..."
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
          />
        </div>
      </div>

      {/* Alert Feed List */}
      {filteredAlerts.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 className="w-8 h-8 text-emerald-600" />}
          title="No Alerts Match Selection"
          description="All sensors and environmental thresholds in this filter category are normal."
        />
      ) : (
        <div className="space-y-3">
          {filteredAlerts.map((alert) => {
            const isCrit = alert.severity === 'critical';
            const isWarn = alert.severity === 'warning';

            return (
              <div
                key={alert.id}
                className={`p-5 rounded-2xl border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                  alert.resolved
                    ? 'bg-slate-50/70 border-slate-200 opacity-75'
                    : isCrit
                    ? 'bg-rose-50/50 border-rose-200 shadow-2xs'
                    : isWarn
                    ? 'bg-amber-50/40 border-amber-200'
                    : 'bg-white border-slate-200'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div className={`p-2.5 rounded-xl shrink-0 mt-0.5 ${
                    alert.resolved ? 'bg-slate-200 text-slate-600' :
                    isCrit ? 'bg-rose-100 text-rose-600 animate-pulse' :
                    isWarn ? 'bg-amber-100 text-amber-600' :
                    'bg-sky-100 text-sky-600'
                  }`}>
                    {alert.resolved ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      <AlertTriangle className="w-5 h-5" />
                    )}
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-bold text-sm text-slate-900">{alert.title}</h4>
                      <span className={`text-[10px] font-bold px-2 py-0.2 rounded-full uppercase ${
                        alert.resolved ? 'bg-slate-200 text-slate-700' :
                        isCrit ? 'bg-rose-100 text-rose-800' :
                        isWarn ? 'bg-amber-100 text-amber-800' :
                        'bg-sky-100 text-sky-800'
                      }`}>
                        {alert.resolved ? 'RESOLVED' : alert.severity}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">
                        {alert.timestamp}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed max-w-3xl">
                      {alert.message}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 mt-2 text-[11px] text-slate-500">
                      {alert.chamberName && (
                        <span>Zone: <strong className="text-slate-700 font-medium">{alert.chamberName}</strong></span>
                      )}
                      {alert.batchNumber && (
                        <>
                          <span>•</span>
                          <span>Lot: <strong className="text-slate-700 font-mono">{alert.batchNumber}</strong></span>
                        </>
                      )}
                      {alert.resolvedAt && (
                        <>
                          <span>•</span>
                          <span className="text-emerald-700 font-medium">Cleared by {alert.resolvedBy} at {alert.resolvedAt}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action buttons */}
                {!alert.resolved && (
                  <div className="flex items-center gap-2 shrink-0 self-end md:self-auto pt-2 md:pt-0 border-t md:border-t-0 border-slate-200/60 w-full md:w-auto justify-end">
                    {!alert.acknowledged && (
                      <button
                        onClick={() => handleAcknowledge(alert.id)}
                        className="px-3 py-1.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-semibold transition-colors"
                      >
                        Acknowledge
                      </button>
                    )}
                    <button
                      onClick={() => handleOpenResolve(alert)}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors shadow-2xs flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Resolve Alarm</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Resolve Alarm Modal */}
      {resolvingAlert && (
        <Modal
          isOpen={!!resolvingAlert}
          onClose={() => setResolvingAlert(null)}
          title={`Resolve Alarm: ${resolvingAlert.title}`}
          subtitle={`Log corrective action for ${resolvingAlert.chamberName || 'the monitored space'}`}
        >
          <div className="space-y-4 text-xs">
            <div className="p-3 bg-slate-50 rounded-xl">
              <span className="text-[10px] text-slate-400 block mb-0.5">Original Alert</span>
              <p className="text-slate-700 font-medium">{resolvingAlert.message}</p>
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">
                Resolution Notes / Remediation Taken
              </label>
              <textarea
                rows={3}
                value={resolutionNote}
                onChange={(e) => setResolutionNote(e.target.value)}
                placeholder="e.g., Ethylene scrubber reactivated, chamber door seal verified, re-calibrated ambient probe..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>

            <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
              <button
                onClick={() => setResolvingAlert(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmResolve}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
              >
                Mark as Cleared
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
