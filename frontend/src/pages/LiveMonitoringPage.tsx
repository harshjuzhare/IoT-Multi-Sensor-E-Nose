import React, { useEffect, useState } from 'react';
import { Activity, Droplets, Flame, Thermometer, Wind, Radio } from 'lucide-react';
import { api } from '../services/api';
import { SensorNode, TelemetryPoint } from '../types';
import { TelemetryChart } from '../components/TelemetryChart';

export const LiveMonitoringPage: React.FC = () => {
  const [sensors, setSensors] = useState<SensorNode[]>([]);
  const [telemetry, setTelemetry] = useState<TelemetryPoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    Promise.all([api.getSensors(), api.getTelemetry()])
      .then(([sensorData, telemetryData]) => {
        if (!mounted) return;
        setSensors(sensorData);
        setTelemetry(telemetryData);
      })
      .catch((error) => console.error('Unable to load sensor status:', error))
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  const metrics = [
    { label: 'Temperature', unit: '°C', icon: Thermometer },
    { label: 'Humidity', unit: '%', icon: Droplets },
    { label: 'Ethylene', unit: 'ppm', icon: Flame },
    { label: 'CO₂', unit: 'ppm', icon: Wind }
  ];

  return (
    <main id="live-monitoring-page" className="space-y-6">
      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
        <div className="flex items-start gap-3">
          <Radio className="mt-1 h-5 w-5 text-amber-700" />
          <div>
            <h2 className="font-semibold text-slate-900">Sensor hardware not connected</h2>
            <p className="mt-1 text-sm text-slate-700">
              Live readings will appear here after the ESP32 and physical sensors are connected.
              No sample or simulated measurements are displayed.
            </p>
            <p className="mt-2 text-xs font-medium text-amber-800">
              {loading ? 'Checking connection…' : sensors.length === 0 ? 'STATUS: NOT CONNECTED' : `STATUS: ${sensors.length} SENSOR(S) DETECTED`}
            </p>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map(({ label, unit, icon: Icon }) => (
          <article key={label} className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600">{label}</span>
              <Icon className="h-5 w-5 text-emerald-700" />
            </div>
            <p className="mt-3 text-3xl font-semibold text-slate-900">-- <span className="text-sm font-normal text-slate-500">{unit}</span></p>
            <p className="mt-1 text-xs text-slate-500">Waiting for sensor data</p>
          </article>
        ))}
      </section>

      <TelemetryChart data={telemetry} title="Environmental Sensor Telemetry" />

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-emerald-700" />
          <h3 className="font-semibold text-slate-900">Connected sensor nodes</h3>
        </div>
        <p className="mt-2 text-sm text-slate-600">
          {sensors.length === 0 ? 'No physical sensor nodes are currently connected.' : `${sensors.length} sensor node(s) detected.`}
        </p>
      </section>
    </main>
  );
};
