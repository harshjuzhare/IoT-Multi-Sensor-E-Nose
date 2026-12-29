import React, { useState, useEffect } from 'react';
import { Sidebar, PageId } from './components/Sidebar';
import { Header } from './components/Header';
import { Modal } from './components/Modal';
import { api } from './services/api';
import { QualityAlert, FruitType, RipenessAnalysisResult } from './types';
import { Sparkles, ScanEye, CheckCircle2, RotateCw, Plus } from 'lucide-react';

// Pages
import { OverviewPage } from './pages/OverviewPage';
import { LiveMonitoringPage } from './pages/LiveMonitoringPage';
import { RipenessAssessmentPage } from './pages/RipenessAssessmentPage';
import { BatchesPage } from './pages/BatchesPage';
import { ColdStoragePage } from './pages/ColdStoragePage';
import { ShelfLifePage } from './pages/ShelfLifePage';
import { AlertsPage } from './pages/AlertsPage';
import { SensorsPage } from './pages/SensorsPage';
import { FruitCatalogPage } from './pages/FruitCatalogPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { SettingsPage } from './pages/SettingsPage';

type AppUser = { id: number; name: string; email: string; role: 'admin' | 'user' };

export default function App({ user, onLogout }: { user: AppUser; onLogout: () => void }) {
  const userPages: PageId[] = ['overview', 'live-monitoring', 'ripeness-assessment'];
  const [currentPage, setCurrentPage] = useState<PageId>(() => {
    const hash = window.location.hash.replace('#', '') as PageId;
    const validPages: PageId[] = [
      'overview',
      'live-monitoring',
      'ripeness-assessment',
      'batches',
      'cold-storage',
      'shelf-life',
      'alerts',
      'sensors',
      'fruit-catalog',
      'analytics',
      'settings'
    ];
    const allowedPages = user.role === 'admin' ? validPages : userPages;
    return allowedPages.includes(hash) ? hash : 'overview';
  });

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [alerts, setAlerts] = useState<QualityAlert[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Quick Action Modals
  const [quickScanOpen, setQuickScanOpen] = useState(false);
  const [quickScanFruit, setQuickScanFruit] = useState<FruitType>('Apples');
  const [quickScanVariety, setQuickScanVariety] = useState('Honeycrisp');
  const [quickScanning, setQuickScanning] = useState(false);
  const [quickScanResult, setQuickScanResult] = useState<RipenessAnalysisResult | null>(null);
  const [quickScanNotification, setQuickScanNotification] = useState<string | null>(null);

  const [quickBatchOpen, setQuickBatchOpen] = useState(false);
  const [quickBatchNumber, setQuickBatchNumber] = useState('');
  const [quickBatchFruit, setQuickBatchFruit] = useState<FruitType>('Apples');
  const [quickBatchVariety, setQuickBatchVariety] = useState('Gala Select');
  const [quickBatchQty, setQuickBatchQty] = useState(12000);
  const [quickBatchBin, setQuickBatchBin] = useState('Bin A-14');

  // Load initial alert feed
  const loadAlertFeed = async () => {
    try {
      const alertList = await api.getAlerts();
      setAlerts(alertList);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadAlertFeed();

    // Listen for hash change for browser navigation
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '') as PageId;
      if (hash) {
        const allowedPages = user.role === 'admin' ? ['overview', 'live-monitoring', 'ripeness-assessment', 'batches', 'cold-storage', 'shelf-life', 'alerts', 'sensors', 'fruit-catalog', 'analytics', 'settings'] : userPages;
        if (allowedPages.includes(hash as PageId)) setCurrentPage(hash as PageId);
        else { setCurrentPage('overview'); window.location.hash = 'overview'; }
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleNavigate = (page: PageId) => {
    if (user.role !== 'admin' && !userPages.includes(page)) page = 'overview';
    setCurrentPage(page);
    window.location.hash = page;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadAlertFeed();
    setTimeout(() => {
      setIsRefreshing(false);
    }, 600);
  };

  const handleRunQuickScan = async () => {
    setQuickScanning(true);
    try {
      const res = await api.runRipenessScan({
        fruitType: quickScanFruit,
        variety: quickScanVariety,
        rfidTag: `RFID-${Math.floor(1000 + Math.random() * 9000)}`
      });
      setQuickScanResult(res);
      setQuickScanNotification(`Fruit scan completed: ${res.stage}`);
      window.setTimeout(() => setQuickScanNotification(null), 4000);
    } catch (err) {
      console.error(err);
    } finally {
      setQuickScanning(false);
    }
  };

  const handleCreateQuickBatch = async () => {
    try {
      await api.createBatch({
        batchNumber: quickBatchNumber || `FS-LOT-${Math.floor(1000 + Math.random() * 9000)}`,
        fruitType: quickBatchFruit,
        variety: quickBatchVariety,
        origin: 'Yakima Valley, WA',
        harvestDate: new Date().toISOString().split('T')[0],
        receivedDate: new Date().toISOString().split('T')[0],
        quantityKg: quickBatchQty,
        storageBin: quickBatchBin,
        chamberId: 'chamber-1',
        currentGrade: 'Grade A',
        brixScore: 14.2,
        firmness: 15.5,
        predictedShelfLifeDays: 20,
        status: 'Storage',
        ripenessStage: 'Optimal',
        qualityScore: 92
      });
      setQuickBatchOpen(false);
      handleNavigate('batches');
    } catch (err) {
      console.error(err);
    }
  };

  const activeAlerts = alerts.filter((a) => !a.acknowledged && !a.resolved);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 antialiased selection:bg-emerald-500 selection:text-white">
      {quickScanNotification && (
        <div role="status" aria-live="polite" className="fixed top-5 right-5 z-[100] flex items-center gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm font-semibold text-emerald-800 shadow-xl">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          <span>{quickScanNotification}</span>
          <button type="button" onClick={() => setQuickScanNotification(null)} aria-label="Dismiss notification" className="ml-2 text-emerald-700 hover:text-emerald-900">×</button>
        </div>
      )}
      {/* Sidebar Navigation */}
      <Sidebar
        currentPage={currentPage}
        user={user}
        onLogout={onLogout}
        onNavigate={handleNavigate}
        activeAlertCount={activeAlerts.length}
        mobileOpen={mobileMenuOpen}
        onMobileClose={() => setMobileMenuOpen(false)}
      />

      {/* Main Content Area */}
      <div className="lg:pl-64 flex flex-col min-h-screen transition-all">
        {/* Top Header */}
        <Header
          currentPage={currentPage}
          userRole={user.role}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigate={handleNavigate}
          onOpenScanModal={() => {
            setQuickScanResult(null);
            setQuickScanOpen(true);
          }}
          onOpenAddBatchModal={() => {
            if (user.role !== 'admin') return;
            setQuickBatchNumber(`FS-LOT-${Math.floor(1000 + Math.random() * 9000)}`);
            setQuickBatchOpen(true);
          }}
          alerts={alerts}
          onRefreshData={handleRefresh}
          isRefreshing={isRefreshing}
        />

        {/* Page Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {currentPage === 'overview' && (
            <OverviewPage
              onNavigate={handleNavigate}
              onOpenScanModal={() => {
                setQuickScanResult(null);
                setQuickScanOpen(true);
              }}
              onOpenAddBatchModal={() => {
                setQuickBatchNumber(`FS-LOT-${Math.floor(1000 + Math.random() * 9000)}`);
                setQuickBatchOpen(true);
              }}
            />
          )}

          {currentPage === 'live-monitoring' && <LiveMonitoringPage />}

          {currentPage === 'ripeness-assessment' && <RipenessAssessmentPage />}

          {currentPage === 'batches' && <BatchesPage />}

          {currentPage === 'cold-storage' && <ColdStoragePage />}

          {currentPage === 'shelf-life' && <ShelfLifePage />}

          {currentPage === 'alerts' && <AlertsPage />}

          {currentPage === 'sensors' && <SensorsPage />}

          {currentPage === 'fruit-catalog' && <FruitCatalogPage />}

          {currentPage === 'analytics' && <AnalyticsPage />}

          {currentPage === 'settings' && <SettingsPage />}
        </main>
      </div>

      {/* Global Header Quick Scan Modal */}
      <Modal
        isOpen={quickScanOpen}
        onClose={() => setQuickScanOpen(false)}
        title="AI Quick Spectroscopic Scan"
        subtitle="Sample fruit sugar Brix, firmness, and senescence index"
      >
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Fruit Commodity</label>
              <select
                value={quickScanFruit}
                onChange={(e) => setQuickScanFruit(e.target.value as FruitType)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              >
                <option value="Apples">🍎 Apples</option>
                <option value="Bananas">🍌 Bananas</option>
                <option value="Mangoes">🥭 Mangoes</option>
                <option value="Avocados">🥑 Avocados</option>
                <option value="Berries">🍓 Berries</option>
                <option value="Citrus">🍊 Citrus</option>
                <option value="Grapes">🍇 Grapes</option>
                <option value="Peaches">🍑 Peaches</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Cultivar / Variety</label>
              <input
                type="text"
                value={quickScanVariety}
                onChange={(e) => setQuickScanVariety(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={handleRunQuickScan}
              disabled={quickScanning}
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition-colors flex items-center justify-center gap-2 shadow-xs"
            >
              {quickScanning ? (
                <>
                  <RotateCw className="w-4 h-4 animate-spin" />
                  Analyzing NIR Reflectance...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Trigger Fast NIR Reading
                </>
              )}
            </button>
          </div>

          {quickScanResult && (
            <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-3">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-5">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700">Predicted Ripeness Class</p>
                <p className="mt-2 text-2xl font-bold text-emerald-900">{quickScanResult.stage}</p>
              </div>
              <div className="grid grid-cols-3 gap-2 text-slate-700 text-xs pt-2 border-t border-slate-200/80">
                <div>
                  <span className="text-[10px] text-slate-400 block">Brix Sugar</span>
                  <strong>{quickScanResult.brixSugar}°Bx</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Firmness</span>
                  <strong>{quickScanResult.firmnessLbs} lbs</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Shelf Life</span>
                  <strong className="text-emerald-600">{quickScanResult.predictedShelfLifeDays} Days</strong>
                </div>
              </div>
              <button
                onClick={() => {
                  setQuickScanOpen(false);
                  handleNavigate('ripeness-assessment');
                }}
                className="text-xs text-emerald-700 font-semibold hover:underline block mx-auto pt-1"
              >
                Open Full Spectroscopic Diagnostic Report →
              </button>
            </div>
          )}
        </div>
      </Modal>

      {/* Global Header Quick Add Batch Modal */}
      {user.role === 'admin' && <Modal
        isOpen={quickBatchOpen}
        onClose={() => setQuickBatchOpen(false)}
        title="Quick Register Intake Pallet"
        subtitle="Log new harvest lot directly into cold chain inventory"
      >
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Batch Code</label>
              <input
                type="text"
                value={quickBatchNumber}
                onChange={(e) => setQuickBatchNumber(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Commodity</label>
              <select
                value={quickBatchFruit}
                onChange={(e) => setQuickBatchFruit(e.target.value as FruitType)}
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

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Variety</label>
              <input
                type="text"
                value={quickBatchVariety}
                onChange={(e) => setQuickBatchVariety(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Quantity (Kg)</label>
              <input
                type="number"
                value={quickBatchQty}
                onChange={(e) => setQuickBatchQty(parseInt(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Rack / Bin</label>
              <input
                type="text"
                value={quickBatchBin}
                onChange={(e) => setQuickBatchBin(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>
          </div>

          <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
            <button
              onClick={() => setQuickBatchOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              onClick={handleCreateQuickBatch}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Save Intake Lot
            </button>
          </div>
        </div>
      </Modal>}
    </div>
  );
}
