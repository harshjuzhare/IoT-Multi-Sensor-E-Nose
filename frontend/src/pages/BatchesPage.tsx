import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  Plus, 
  Download, 
  Eye, 
  Edit3, 
  Trash2, 
  Boxes, 
  Calendar, 
  MapPin, 
  Layers,
  Sparkles,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { api } from '../services/api';
import { Batch, FruitType, BatchStatus, RipenessStage, Chamber } from '../types';
import { Modal } from '../components/Modal';
import { LoadingState } from '../components/LoadingState';
import { EmptyState } from '../components/EmptyState';

export const BatchesPage: React.FC = () => {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [chambers, setChambers] = useState<Chamber[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedFruit, setSelectedFruit] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');

  // Detail Modal
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  
  // Add / Edit Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<Batch>>({
    batchNumber: '',
    fruitType: 'Apples',
    variety: '',
    origin: '',
    quantityKg: 10000,
    storageBin: 'Bin A-01',
    chamberId: 'chamber-1',
    currentGrade: 'Grade A',
    brixScore: 14.0,
    firmness: 15.0,
    predictedShelfLifeDays: 20,
    status: 'Storage',
    ripenessStage: 'Optimal',
    qualityScore: 92,
    notes: ''
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [batchList, chamberList] = await Promise.all([
        api.getBatches(),
        api.getChambers()
      ]);
      setBatches(batchList);
      setChambers(chamberList);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredBatches = batches.filter((b) => {
    const matchesFruit = selectedFruit === 'All' || b.fruitType === selectedFruit;
    const matchesStatus = selectedStatus === 'All' || b.status === selectedStatus;
    const q = search.toLowerCase();
    const matchesSearch = 
      b.batchNumber.toLowerCase().includes(q) ||
      b.variety.toLowerCase().includes(q) ||
      b.origin.toLowerCase().includes(q) ||
      b.storageBin.toLowerCase().includes(q);
    return matchesFruit && matchesStatus && matchesSearch;
  });

  const handleOpenAdd = () => {
    setFormData({
      batchNumber: `FS-LOT-${Math.floor(1000 + Math.random() * 9000)}`,
      fruitType: 'Apples',
      variety: 'Gala Select',
      origin: 'Yakima, WA',
      quantityKg: 12000,
      storageBin: 'Bin A-22',
      chamberId: chambers[0]?.id || 'chamber-1',
      currentGrade: 'Grade A',
      brixScore: 14.5,
      firmness: 16.0,
      predictedShelfLifeDays: 22,
      status: 'Storage',
      ripenessStage: 'Optimal',
      qualityScore: 94,
      notes: 'Initial intake completed. Good color distribution.'
    });
    setIsAddModalOpen(true);
  };

  const handleSaveAdd = async () => {
    try {
      const created = await api.createBatch({
        batchNumber: formData.batchNumber || `FS-LOT-${Date.now()}`,
        fruitType: formData.fruitType as FruitType,
        variety: formData.variety || 'Commercial Grade',
        origin: formData.origin || 'Regional Grower',
        harvestDate: new Date().toISOString().split('T')[0],
        receivedDate: new Date().toISOString().split('T')[0],
        quantityKg: Number(formData.quantityKg) || 5000,
        storageBin: formData.storageBin || 'Bin X-01',
        chamberId: formData.chamberId || 'chamber-1',
        currentGrade: formData.currentGrade as any || 'Grade A',
        brixScore: Number(formData.brixScore) || 12,
        firmness: Number(formData.firmness) || 10,
        predictedShelfLifeDays: Number(formData.predictedShelfLifeDays) || 14,
        status: formData.status as BatchStatus || 'Storage',
        ripenessStage: formData.ripenessStage as RipenessStage || 'Optimal',
        qualityScore: Number(formData.qualityScore) || 90,
        notes: formData.notes
      });
      setBatches([created, ...batches]);
      setIsAddModalOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenEdit = (batch: Batch) => {
    setSelectedBatch(batch);
    setFormData(batch);
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!selectedBatch) return;
    try {
      const updated = await api.updateBatch(selectedBatch.id, formData);
      setBatches((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      setIsEditModalOpen(false);
      setSelectedBatch(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to remove this batch from active tracking?')) {
      await api.deleteBatch(id);
      setBatches((prev) => prev.filter((b) => b.id !== id));
      if (selectedBatch?.id === id) setSelectedBatch(null);
    }
  };

  const handleExportCsv = () => {
    const headers = ['BatchNumber', 'FruitType', 'Variety', 'Origin', 'QuantityKg', 'Bin', 'Brix', 'Firmness', 'ShelfLifeDays', 'Stage', 'Status', 'Grade'];
    const rows = filteredBatches.map((b) => [
      b.batchNumber,
      b.fruitType,
      b.variety,
      `"${b.origin}"`,
      b.quantityKg,
      b.storageBin,
      b.brixScore,
      b.firmness,
      b.predictedShelfLifeDays,
      b.ripenessStage,
      b.status,
      b.currentGrade
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `FruitSense_Batches_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div id="batches-page" className="space-y-6">
      {/* Top Controls Bar */}
      <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">Fruit Batches & Pallet Lots</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Real-time inventory tracking with optical Brix, Magness-Taylor firmness & dynamic shelf life
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="btn-export-batches-csv"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-xl transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Manifest</span>
            </button>

            <button
              id="btn-add-batch-action"
              onClick={handleOpenAdd}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Register Intake Batch</span>
            </button>
          </div>
        </div>

        {/* Filter row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              id="input-batch-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search batch ID, variety, origin, bin..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            />
          </div>

          {/* Fruit Category Filter */}
          <select
            id="filter-batch-fruit"
            value={selectedFruit}
            onChange={(e) => setSelectedFruit(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
          >
            <option value="All">All Commodities (All Fruits)</option>
            <option value="Apples">Apples</option>
            <option value="Bananas">Bananas</option>
            <option value="Mangoes">Mangoes</option>
            <option value="Avocados">Avocados</option>
            <option value="Berries">Berries</option>
            <option value="Citrus">Citrus</option>
            <option value="Grapes">Grapes</option>
            <option value="Peaches">Peaches</option>
          </select>

          {/* Status Filter */}
          <select
            id="filter-batch-status"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
          >
            <option value="All">All Statuses</option>
            <option value="Storage">In Storage</option>
            <option value="Inspection">Inspection Station</option>
            <option value="Arrived">Freshly Arrived</option>
            <option value="Dispatched">Dispatched</option>
            <option value="Quarantined">Quarantined</option>
          </select>
        </div>
      </div>

      {/* Batches Table or Empty State */}
      {loading ? (
        <LoadingState message="Loading fruit batch registry..." />
      ) : filteredBatches.length === 0 ? (
        <EmptyState
          title="No Matching Batches Found"
          description="Try clearing your search query or commodity filter to view other lots."
          actionLabel="Clear Filters"
          onAction={() => {
            setSearch('');
            setSelectedFruit('All');
            setSelectedStatus('All');
          }}
        />
      ) : (
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Batch Number / Variety</th>
                  <th className="py-3 px-4">Commodity</th>
                  <th className="py-3 px-4">Location / Bin</th>
                  <th className="py-3 px-4">Net Mass</th>
                  <th className="py-3 px-4">Ripeness</th>
                  <th className="py-3 px-4">Brix / Firmness</th>
                  <th className="py-3 px-4">Shelf-Life</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredBatches.map((batch) => (
                  <tr key={batch.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{batch.batchNumber}</div>
                      <div className="text-[11px] text-slate-500 font-medium">
                        {batch.variety} • {batch.origin}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800">{batch.fruitType}</td>
                    <td className="py-3.5 px-4">
                      <span className="font-mono text-slate-700 bg-slate-100 px-2 py-0.5 rounded font-semibold text-[11px]">
                        {batch.storageBin}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-medium text-slate-700">
                      {(batch.quantityKg / 1000).toFixed(1)} T
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        batch.ripenessStage === 'Optimal' ? 'bg-amber-100 text-amber-800' :
                        batch.ripenessStage === 'Early Ripe' ? 'bg-emerald-100 text-emerald-800' :
                        batch.ripenessStage === 'Unripe' ? 'bg-sky-100 text-sky-800' :
                        batch.ripenessStage === 'Overripe' ? 'bg-orange-100 text-orange-800' :
                        'bg-rose-100 text-rose-800'
                      }`}>
                        {batch.ripenessStage}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-700">
                      <div>{batch.brixScore}°Bx</div>
                      <div className="text-[10px] text-slate-400">{batch.firmness} lbs</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className={`font-bold ${
                        batch.predictedShelfLifeDays <= 3 ? 'text-rose-600' :
                        batch.predictedShelfLifeDays <= 7 ? 'text-amber-600' :
                        'text-emerald-600'
                      }`}>
                        {batch.predictedShelfLifeDays} days
                      </div>
                      <span className="text-[10px] text-slate-400">{batch.currentGrade}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                        batch.status === 'Storage' ? 'bg-blue-50 text-blue-700' :
                        batch.status === 'Inspection' ? 'bg-purple-50 text-purple-700' :
                        batch.status === 'Dispatched' ? 'bg-slate-100 text-slate-600' :
                        batch.status === 'Arrived' ? 'bg-emerald-50 text-emerald-700' :
                        'bg-rose-100 text-rose-800'
                      }`}>
                        {batch.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedBatch(batch)}
                          className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(batch)}
                          className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                          title="Edit Parameters"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(batch.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Delete Batch"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Batch Details Modal */}
      {selectedBatch && (
        <Modal
          isOpen={!!selectedBatch}
          onClose={() => setSelectedBatch(null)}
          title={`Batch Details: ${selectedBatch.batchNumber}`}
          subtitle={`${selectedBatch.fruitType} - ${selectedBatch.variety}`}
        >
          <div className="space-y-5 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 bg-slate-50 rounded-xl">
                <span className="text-[10px] text-slate-400">Net Quantity</span>
                <p className="font-bold text-base text-slate-900">{selectedBatch.quantityKg.toLocaleString()} kg</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl">
                <span className="text-[10px] text-slate-400">Quality Score</span>
                <p className="font-bold text-base text-emerald-600">{selectedBatch.qualityScore}%</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl">
                <span className="text-[10px] text-slate-400">Soluble Solids</span>
                <p className="font-bold text-base text-slate-900">{selectedBatch.brixScore}°Bx</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl">
                <span className="text-[10px] text-slate-400">Forecast Shelf-Life</span>
                <p className="font-bold text-base text-slate-900">{selectedBatch.predictedShelfLifeDays} Days</p>
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Origin:</span>
                <span className="font-semibold text-slate-800">{selectedBatch.origin}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Harvest Date:</span>
                <span className="font-mono text-slate-800">{selectedBatch.harvestDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Facility Intake Date:</span>
                <span className="font-mono text-slate-800">{selectedBatch.receivedDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Storage Location:</span>
                <span className="font-mono font-semibold text-slate-800">{selectedBatch.storageBin}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Grade Classification:</span>
                <span className="font-semibold text-emerald-700">{selectedBatch.currentGrade}</span>
              </div>
            </div>

            {selectedBatch.notes && (
              <div>
                <span className="text-slate-500 font-semibold block mb-1">Quality Inspector Notes:</span>
                <p className="p-3 bg-amber-50/60 border border-amber-200/60 rounded-xl text-slate-700 leading-relaxed">
                  {selectedBatch.notes}
                </p>
              </div>
            )}

            <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
              <button
                onClick={() => setSelectedBatch(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Add / Register Intake Batch Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Register Fresh Intake Batch"
        subtitle="Record new fruit pallet arrival into facility inventory"
      >
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Batch Code</label>
              <input
                type="text"
                value={formData.batchNumber}
                onChange={(e) => setFormData({ ...formData, batchNumber: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Commodity Type</label>
              <select
                value={formData.fruitType}
                onChange={(e) => setFormData({ ...formData, fruitType: e.target.value as FruitType })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              >
                <option value="Apples">Apples</option>
                <option value="Bananas">Bananas</option>
                <option value="Mangoes">Mangoes</option>
                <option value="Avocados">Avocados</option>
                <option value="Berries">Berries</option>
                <option value="Citrus">Citrus</option>
                <option value="Grapes">Grapes</option>
                <option value="Peaches">Peaches</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Cultivar / Variety</label>
              <input
                type="text"
                value={formData.variety}
                onChange={(e) => setFormData({ ...formData, variety: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Origin / Farm</label>
              <input
                type="text"
                value={formData.origin}
                onChange={(e) => setFormData({ ...formData, origin: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Quantity (Kg)</label>
              <input
                type="number"
                value={formData.quantityKg}
                onChange={(e) => setFormData({ ...formData, quantityKg: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Storage Chamber</label>
              <select
                value={formData.chamberId}
                onChange={(e) => setFormData({ ...formData, chamberId: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              >
                {chambers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name.split(' - ')[0]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Storage Bin</label>
              <input
                type="text"
                value={formData.storageBin}
                onChange={(e) => setFormData({ ...formData, storageBin: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Brix (°Bx)</label>
              <input
                type="number"
                step="0.1"
                value={formData.brixScore}
                onChange={(e) => setFormData({ ...formData, brixScore: parseFloat(e.target.value) || 0 })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Firmness (lbs)</label>
              <input
                type="number"
                step="0.1"
                value={formData.firmness}
                onChange={(e) => setFormData({ ...formData, firmness: parseFloat(e.target.value) || 0 })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Shelf Life (Days)</label>
              <input
                type="number"
                value={formData.predictedShelfLifeDays}
                onChange={(e) => setFormData({ ...formData, predictedShelfLifeDays: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1">Inspector Quality Notes</label>
            <textarea
              rows={2}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              placeholder="Visual inspection details, starch index, absence of rot..."
            />
          </div>

          <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
            <button
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveAdd}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
            >
              Register Lot
            </button>
          </div>
        </div>
      </Modal>

      {/* Edit Batch Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title={`Edit Batch: ${selectedBatch?.batchNumber}`}
        subtitle="Update stage, status or location"
      >
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Ripeness Stage</label>
              <select
                value={formData.ripenessStage}
                onChange={(e) => setFormData({ ...formData, ripenessStage: e.target.value as RipenessStage })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              >
                <option value="Unripe">Unripe</option>
                <option value="Early Ripe">Early Ripe</option>
                <option value="Optimal">Optimal</option>
                <option value="Overripe">Overripe</option>
                <option value="Spoiled">Spoiled</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Lot Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as BatchStatus })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              >
                <option value="Storage">In Storage</option>
                <option value="Inspection">Inspection Station</option>
                <option value="Arrived">Freshly Arrived</option>
                <option value="Dispatched">Dispatched</option>
                <option value="Quarantined">Quarantined</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Storage Bin</label>
              <input
                type="text"
                value={formData.storageBin}
                onChange={(e) => setFormData({ ...formData, storageBin: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Forecast Shelf Life (Days)</label>
              <input
                type="number"
                value={formData.predictedShelfLifeDays}
                onChange={(e) => setFormData({ ...formData, predictedShelfLifeDays: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1">Notes / Adjustments</label>
            <textarea
              rows={2}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            />
          </div>

          <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
            <button
              onClick={() => setIsEditModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveEdit}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
            >
              Update Batch Record
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
