import React, { useEffect, useState } from 'react';
import { Radio, WifiOff } from 'lucide-react';
import { api } from '../services/api';
import { SensorNode } from '../types';

export const SensorsPage: React.FC = () => {
  const [sensors, setSensors] = useState<SensorNode[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    api.getSensors()
      .then((data) => { if (mounted) setSensors(data); })
      .catch((error) => console.error('Unable to load sensors:', error))
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  return (
    <main id="sensors-page" className="space-y-5">
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-3">
          <Radio className="h-6 w-6 text-emerald-700" />
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Sensor connection status</h2>
            <p className="text-sm text-slate-500">ESP32 and multi-sensor hardware monitoring</p>
          </div>
        </div>
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-5">
          <div className="flex items-center gap-3">
            <WifiOff className="h-5 w-5 text-amber-700" />
            <span className="font-semibold text-amber-900">
              {loading ? 'Checking connection…' : sensors.length === 0 ? 'NOT CONNECTED' : 'CONNECTED'}
            </span>
          </div>
          <p className="mt-2 text-sm text-slate-700">
            {sensors.length === 0
              ? 'No physical sensor nodes have been detected. Sensor readings, signal strength and battery values are unavailable until hardware is connected.'
              : `${sensors.length} sensor node(s) detected.`}
          </p>
        </div>
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            ['Total sensors', String(sensors.length)],
            ['Online sensors', String(sensors.filter((sensor) => sensor.status === 'online').length)],
            ['Offline sensors', String(sensors.filter((sensor) => sensor.status === 'offline').length)]
          ].map(([label, value]) => (
            <div key={label} className="rounded-lg border border-slate-200 p-4">
              <p className="text-xs text-slate-500">{label}</p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">{value}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
};
