import React, { useState } from 'react';
import { 
  Menu, 
  Bell, 
  Sparkles, 
  Plus, 
  RefreshCw, 
  CheckCircle2, 
  AlertTriangle,
  ExternalLink
} from 'lucide-react';
import { PageId } from './Sidebar';
import { QualityAlert } from '../types';

interface HeaderProps {
  currentPage: PageId;
  userRole: 'admin' | 'user';
  onOpenMobileMenu: () => void;
  onNavigate: (page: PageId) => void;
  onOpenScanModal: () => void;
  onOpenAddBatchModal: () => void;
  alerts: QualityAlert[];
  onRefreshData: () => void;
  isRefreshing?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  userRole,
  onOpenMobileMenu,
  onNavigate,
  onOpenScanModal,
  onOpenAddBatchModal,
  alerts,
  onRefreshData,
  isRefreshing = false
}) => {
  const [showNotifications, setShowNotifications] = useState(false);

  const pageTitles: Record<PageId, { title: string; subtitle: string }> = {
    overview: {
      title: 'Facility Executive Overview',
      subtitle: 'Real-time telemetry, cold room integrity & fruit quality indices'
    },
    'live-monitoring': {
      title: 'Live Storage Telemetry & Chambers',
      subtitle: 'Multi-gas sensing (C₂H₄, CO₂), ambient temp and moisture monitoring'
    },
    'ripeness-assessment': {
      title: 'AI Ripeness & Spectroscopic Analysis',
      subtitle: 'NIR optical inspection, Brix sugar estimation & senescence grading'
    },
    batches: {
      title: 'Batch & Pallet Inventory',
      subtitle: 'Traceability from harvest origin through cold storage and dispatch'
    },
    'cold-storage': {
      title: 'Cold Storage Chambers & CA Control',
      subtitle: 'Controlled Atmosphere (ULO) regulation, ethylene scrubbing and setpoints'
    },
    'shelf-life': {
      title: 'Shelf-Life Forecasting & Decay Modeling',
      subtitle: 'Predictive degradation curves and priority dispatch scheduling'
    },
    alerts: {
      title: 'Anomaly Detection & Quality Alarms',
      subtitle: 'Threshold violation triage, gas spikes, and refrigeration excursions'
    },
    sensors: {
      title: 'IoT Sensor Node Fleet',
      subtitle: 'BLE and LoRaWAN hardware status, calibration records and signal metrics'
    },
    'fruit-catalog': {
      title: 'Fruit Specifications & Threshold Catalog',
      subtitle: 'Post-harvest physiological targets and ethylene tolerance rules'
    },
    analytics: {
      title: 'Quality Analytics & Spoilage Reduction',
      subtitle: 'Historical loss prevention metrics and economic value preservation'
    },
    settings: {
      title: 'Facility & System Configuration',
      subtitle: 'Global setpoint limits, notification routing, and algorithm tuning'
    }
  };

  const currentMeta = pageTitles[currentPage] || { title: 'Dashboard', subtitle: '' };
  const unacknowledgedAlerts = alerts.filter((a) => !a.acknowledged && !a.resolved);

  return (
    <header id="app-header" className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 h-16 flex items-center justify-between">
      {/* Left side: mobile toggle + Page Titles */}
      <div className="flex items-center gap-3">
        <button
          id="btn-sidebar-toggle"
          onClick={onOpenMobileMenu}
          className="p-2 -ml-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg lg:hidden"
          title="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight leading-tight">
            {currentMeta.title}
          </h1>
          <p className="hidden md:block text-xs text-slate-500 leading-none mt-0.5">
            {currentMeta.subtitle}
          </p>
        </div>
      </div>

      {/* Right side: Actions */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Live sync button */}
        <button
          id="btn-refresh-telemetry"
          onClick={onRefreshData}
          disabled={isRefreshing}
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors"
          title="Refresh telemetry"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-emerald-600' : ''}`} />
          <span className="hidden md:inline">Sync Sensors</span>
        </button>

        {/* Quick Action: AI Scan */}
        <button
          id="btn-header-quick-scan"
          onClick={onOpenScanModal}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200/70 transition-colors shadow-2xs"
        >
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          <span className="hidden sm:inline">AI Quick Scan</span>
          <span className="sm:hidden">Scan</span>
        </button>

        {/* Quick Action: Add Batch */}
        {userRole === 'admin' && <button
          id="btn-header-add-batch"
          onClick={onOpenAddBatchModal}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors shadow-xs"
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">New Batch</span>
          <span className="sm:hidden">New</span>
        </button>

        </button>}

        {/* Notification Bell Dropdown */}
        {userRole === 'admin' && <div className="relative">
          <button
            id="btn-notifications-dropdown"
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
            title="Notifications"
          >
            <Bell className="w-5 h-5" />
            {unacknowledgedAlerts.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-white" />
            )}
          </button>

          {/* Notifications Flyout */}
          {showNotifications && (
            <div
              id="notifications-popover"
              className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-2xl shadow-xl py-3 z-50 animate-in fade-in zoom-in-95 duration-150"
            >
              <div className="px-4 pb-2 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Quality Alerts ({alerts.length})
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    {unacknowledgedAlerts.length} requiring immediate attention
                  </p>
                </div>
                <button
                  id="btn-view-all-alerts"
                  onClick={() => {
                    setShowNotifications(false);
                    onNavigate('alerts');
                  }}
                  className="text-xs font-medium text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                >
                  View all <ExternalLink className="w-3 h-3" />
                </button>
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                {alerts.slice(0, 4).map((alert) => (
                  <div
                    key={alert.id}
                    onClick={() => {
                      setShowNotifications(false);
                      onNavigate('alerts');
                    }}
                    className={`p-3.5 hover:bg-slate-50 cursor-pointer transition-colors ${
                      !alert.acknowledged ? 'bg-amber-50/40' : ''
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <div className="mt-0.5">
                        {alert.severity === 'critical' ? (
                          <AlertTriangle className="w-4 h-4 text-rose-600" />
                        ) : alert.severity === 'warning' ? (
                          <AlertTriangle className="w-4 h-4 text-amber-500" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4 text-sky-500" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-semibold text-slate-800 truncate">
                            {alert.title}
                          </p>
                          <span className="text-[10px] text-slate-400 shrink-0">
                            {alert.timestamp}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 line-clamp-2 mt-0.5">
                          {alert.message}
                        </p>
                        {alert.chamberName && (
                          <span className="inline-block mt-1 text-[10px] font-medium text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded">
                            {alert.chamberName}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>}
      </div>
    </header>
  );
};
