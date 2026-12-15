import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  Building2, 
  Sliders, 
  Bell, 
  Save, 
  RotateCcw, 
  Check, 
  ShieldCheck, 
  Database,
  Radio
} from 'lucide-react';
import { api } from '../services/api';
import { LoadingState } from '../components/LoadingState';

export const SettingsPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [form, setForm] = useState({
    facilityName: 'FruitSense Central Post-Harvest Facility',
    facilityCode: 'WH-PACIFIC-04',
    address: '1420 Cold Chain Parkway, Yakima Valley, WA 98901',
    leadAgronomist: 'Dr. Elena Rostova',
    contactEmail: 'alerts@fruitsense.internal',
    defaultTempC: 1.0,
    defaultHumidityPct: 90,
    defaultEthyleneAlarmPpm: 0.5,
    autoScrubberPurge: true,
    emailAlertsEnabled: true,
    smsAlertsCritical: true,
    webhookUrl: 'https://api.coldchain-wms.corp/v1/telemetry-sync',
    sensorHeartbeatIntervalSec: 60,
    opticalModelVersion: 'FruitSense Vision-NIR v2.4 (Active)'
  });

  useEffect(() => {
    // Load persisted settings if any
    const stored = localStorage.getItem('fruitsense_system_settings');
    if (stored) {
      try {
        setForm(JSON.parse(stored));
      } catch (e) {
        console.error(e);
      }
    }
    setLoading(false);
  }, []);

  const handleSave = () => {
    localStorage.setItem('fruitsense_system_settings', JSON.stringify(form));
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleResetData = () => {
    if (window.confirm('Reset all demo batches, sensor alerts, and chamber settings back to initial factory demo state?')) {
      api.resetDemoData();
      window.location.reload();
    }
  };

  if (loading) return <LoadingState message="Loading system settings..." />;

  return (
    <div id="settings-page" className="space-y-6 max-w-5xl">
      {/* Top Banner */}
      <div className="p-6 bg-white border border-slate-200/80 rounded-2xl shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 uppercase tracking-wider">
            <Settings className="w-4 h-4" />
            <span>Facility Infrastructure Configuration</span>
          </div>
          <h2 className="text-lg font-bold text-slate-900 mt-1">
            System Preferences & Operational Setpoints
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure default environmental thresholds, automated scrubber triggers, and WMS integrations
          </p>
        </div>

        <button
          id="btn-save-settings"
          onClick={handleSave}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors shadow-xs"
        >
          {savedSuccess ? (
            <>
              <Check className="w-4 h-4" />
              <span>Saved Successfully!</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Save System Config</span>
            </>
          )}
        </button>
      </div>

      {/* Facility Profile */}
      <div className="p-6 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <Building2 className="w-4 h-4 text-emerald-600" />
          <h3 className="font-bold text-sm text-slate-900">Facility Profile & Location</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block text-slate-700 font-semibold mb-1">Facility Name</label>
            <input
              type="text"
              value={form.facilityName}
              onChange={(e) => setForm({ ...form, facilityName: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1">Facility Identifier Code</label>
            <input
              type="text"
              value={form.facilityCode}
              onChange={(e) => setForm({ ...form, facilityCode: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1">Physical Warehouse Address</label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1">Lead Agronomist / Manager</label>
            <input
              type="text"
              value={form.leadAgronomist}
              onChange={(e) => setForm({ ...form, leadAgronomist: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            />
          </div>
        </div>
      </div>

      {/* Default Environmental Setpoints */}
      <div className="p-6 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <Sliders className="w-4 h-4 text-emerald-600" />
          <h3 className="font-bold text-sm text-slate-900">Default Environmental Setpoints & Alarm Triggers</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block text-slate-700 font-semibold mb-1">Default Core Temp (°C)</label>
            <input
              type="number"
              step="0.1"
              value={form.defaultTempC}
              onChange={(e) => setForm({ ...form, defaultTempC: parseFloat(e.target.value) || 0 })}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1">Default Target Humidity (% RH)</label>
            <input
              type="number"
              step="1"
              value={form.defaultHumidityPct}
              onChange={(e) => setForm({ ...form, defaultHumidityPct: parseFloat(e.target.value) || 0 })}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1">Ethylene Alarm Ceiling (ppm)</label>
            <input
              type="number"
              step="0.05"
              value={form.defaultEthyleneAlarmPpm}
              onChange={(e) => setForm({ ...form, defaultEthyleneAlarmPpm: parseFloat(e.target.value) || 0 })}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            />
          </div>
        </div>

        <div className="pt-2">
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={form.autoScrubberPurge}
              onChange={(e) => setForm({ ...form, autoScrubberPurge: e.target.checked })}
              className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
            />
            <span>Automate Scrubber Activation: Automatically engage ethylene scrubbers when concentration exceeds threshold</span>
          </label>
        </div>
      </div>

      {/* Notification Dispatch & Integrations */}
      <div className="p-6 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <Bell className="w-4 h-4 text-emerald-600" />
          <h3 className="font-bold text-sm text-slate-900">Alert Dispatch & WMS ERP Webhooks</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block text-slate-700 font-semibold mb-1">Operations Contact Email</label>
            <input
              type="email"
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1">WMS / ERP Webhook Sync URL</label>
            <input
              type="text"
              value={form.webhookUrl}
              onChange={(e) => setForm({ ...form, webhookUrl: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono text-[11px] focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            />
          </div>
        </div>

        <div className="pt-2 space-y-2">
          <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.emailAlertsEnabled}
              onChange={(e) => setForm({ ...form, emailAlertsEnabled: e.target.checked })}
              className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
            />
            <span>Email Daily Digest & Excursion Summaries</span>
          </label>

          <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.smsAlertsCritical}
              onChange={(e) => setForm({ ...form, smsAlertsCritical: e.target.checked })}
              className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
            />
            <span>SMS Critical Priority Escalation (Sends immediate alert to on-call agronomist on thermal runaway)</span>
          </label>
        </div>
      </div>

      {/* AI Spectrometry Model & Demo State Management */}
      <div className="p-6 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-slate-600" />
            <h3 className="font-bold text-sm text-slate-900">Demo Data Storage & Sensor Mesh</h3>
          </div>
          <span className="text-[10px] font-mono bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">
            {form.opticalModelVersion}
          </span>
        </div>

        <p className="text-xs text-slate-500">
          The dashboard is currently running in simulated standalone demo mode with client-side localStorage persistence for all batches, telemetry points, sensor nodes, and alarms.
        </p>

        <div className="pt-2 flex items-center justify-between">
          <span className="text-xs text-slate-500">Need to reset demo changes?</span>
          <button
            onClick={handleResetData}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo Data to Initial State</span>
          </button>
        </div>
      </div>
    </div>
  );
};
