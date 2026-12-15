import React, { useState, useEffect } from 'react';
import { 
  Apple, 
  Search, 
  Thermometer, 
  Droplets, 
  Wind, 
  Flame, 
  Sparkles, 
  Layers, 
  Info
} from 'lucide-react';
import { api } from '../services/api';
import { FruitSpec } from '../types';
import { LoadingState } from '../components/LoadingState';
import { Modal } from '../components/Modal';

export const FruitCatalogPage: React.FC = () => {
  const [catalog, setCatalog] = useState<FruitSpec[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedSpec, setSelectedSpec] = useState<FruitSpec | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const data = await api.getFruitCatalog();
        setCatalog(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filtered = catalog.filter((spec) => {
    const q = search.toLowerCase();
    return (
      spec.name.toLowerCase().includes(q) ||
      spec.category.toLowerCase().includes(q) ||
      spec.description.toLowerCase().includes(q) ||
      spec.varietyList.some((v) => v.toLowerCase().includes(q))
    );
  });

  if (loading) return <LoadingState message="Loading USDA & FAO post-harvest fruit catalog..." />;

  return (
    <div id="fruit-catalog-page" className="space-y-6">
      {/* Top Header Banner */}
      <div className="p-6 bg-white border border-slate-200/80 rounded-2xl shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 uppercase tracking-wider">
            <Apple className="w-4 h-4" />
            <span>Post-Harvest Commodity Library</span>
          </div>
          <h2 className="text-lg font-bold text-slate-900 mt-1">
            Fruit Physiology & Controlled Atmosphere Protocols
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Calibrated storage temperatures, respiration profiles, and sugar/firmness grade standards
          </p>
        </div>

        {/* Search */}
        <div className="relative min-w-[260px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search fruit, cultivar, description..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
          />
        </div>
      </div>

      {/* Commodity Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((spec) => (
          <div
            key={spec.id}
            className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between"
          >
            <div>
              {/* Header */}
              <div className="flex items-start justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl">{spec.icon}</span>
                  <div>
                    <h3 className="font-bold text-base text-slate-900">{spec.name}</h3>
                    <p className="text-xs text-slate-400">{spec.category} Commodity</p>
                  </div>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  spec.ethyleneSensitivity === 'Very High' || spec.ethyleneSensitivity === 'High'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-sky-100 text-sky-800'
                }`}>
                  {spec.ethyleneSensitivity} Ethylene
                </span>
              </div>

              {/* Optimum CA Parameters Matrix */}
              <div className="grid grid-cols-2 gap-2 mt-4 text-xs">
                <div className="p-2.5 rounded-xl bg-slate-50">
                  <span className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Thermometer className="w-3 h-3 text-sky-500" />
                    Storage Temp
                  </span>
                  <div className="font-bold text-slate-900 mt-1">
                    {spec.optimalTempMin}°C – {spec.optimalTempMax}°C
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-50">
                  <span className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Droplets className="w-3 h-3 text-emerald-500" />
                    Relative Humidity
                  </span>
                  <div className="font-bold text-slate-900 mt-1">
                    {spec.optimalHumidityMin}% – {spec.optimalHumidityMax}%
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-50">
                  <span className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Wind className="w-3 h-3 text-purple-500" />
                    Target Brix
                  </span>
                  <div className="font-bold text-slate-900 mt-1">
                    {spec.targetBrix}°Bx
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-50">
                  <span className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Flame className="w-3 h-3 text-amber-500" />
                    Target Firmness
                  </span>
                  <div className="font-bold text-slate-900 mt-1">
                    {spec.targetFirmness} lbs
                  </div>
                </div>
              </div>

              {/* Varieties Chips */}
              <div className="mt-4 pt-3 border-t border-slate-100">
                <span className="text-[10px] text-slate-400 uppercase font-semibold tracking-wider block mb-1.5">
                  Calibrated Cultivars ({spec.varietyList.length})
                </span>
                <div className="flex flex-wrap gap-1">
                  {spec.varietyList.map((variety) => (
                    <span
                      key={variety}
                      className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-700"
                    >
                      {variety}
                    </span>
                  ))}
                </div>
              </div>

              {/* Storage Life Expectancy */}
              <div className="mt-3.5 flex items-center justify-between text-xs text-slate-500">
                <span>Standard Shelf Life:</span>
                <strong className="text-slate-900 font-bold">{spec.standardShelfLifeDays} Days</strong>
              </div>
            </div>

            {/* View Full Protocol Button */}
            <div className="mt-5 pt-3 border-t border-slate-100">
              <button
                onClick={() => setSelectedSpec(spec)}
                className="w-full py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 font-semibold text-xs transition-colors flex items-center justify-center gap-1.5"
              >
                <Info className="w-3.5 h-3.5 text-slate-600" />
                <span>View Preservation Protocol</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Commodity Protocol Modal */}
      {selectedSpec && (
        <Modal
          isOpen={!!selectedSpec}
          onClose={() => setSelectedSpec(null)}
          title={`${selectedSpec.icon} ${selectedSpec.name}`}
          subtitle="Comprehensive Post-Harvest Preservation & Quality Guide"
        >
          <div className="space-y-4 text-xs">
            <div className="p-3 bg-slate-50 rounded-xl">
              <span className="text-[10px] text-slate-400 font-medium">Agronomic Description & Pathology</span>
              <p className="text-slate-700 leading-relaxed mt-1">{selectedSpec.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-slate-50 rounded-xl">
                <span className="text-[10px] text-slate-400">Ethylene Sensitivity</span>
                <p className="font-bold text-slate-900 text-sm mt-0.5">
                  {selectedSpec.ethyleneSensitivity}
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl">
                <span className="text-[10px] text-slate-400">Standard Holding Life</span>
                <p className="font-bold text-emerald-700 text-sm mt-0.5">
                  Up to {selectedSpec.standardShelfLifeDays} Days in CA
                </p>
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Ideal Temp Range:</span>
                <span className="font-bold text-slate-800">{selectedSpec.optimalTempMin}°C – {selectedSpec.optimalTempMax}°C</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Relative Humidity:</span>
                <span className="font-bold text-slate-800">{selectedSpec.optimalHumidityMin}% – {selectedSpec.optimalHumidityMax}% RH</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Target Soluble Solids:</span>
                <span className="font-bold text-slate-800">{selectedSpec.targetBrix}° Brix</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Magness-Taylor Firmness:</span>
                <span className="font-bold text-slate-800">{selectedSpec.targetFirmness} lbs</span>
              </div>
            </div>

            <div>
              <span className="font-semibold text-slate-700 block mb-1">Supported Commercial Cultivars</span>
              <div className="p-3 bg-slate-50 rounded-xl flex flex-wrap gap-1.5">
                {selectedSpec.varietyList.map((v) => (
                  <span key={v} className="px-2 py-0.5 bg-white border border-slate-200 rounded text-slate-800 font-medium">
                    {v}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
              <button
                onClick={() => setSelectedSpec(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white font-semibold"
              >
                Close Protocol
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
