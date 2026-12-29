import React from 'react';
import { 
  LayoutDashboard, 
  Activity, 
  ScanEye, 
  Boxes, 
  ThermometerSnowflake, 
  Hourglass, 
  AlertTriangle, 
  Radio, 
  BookOpen, 
  BarChart3, 
  Settings,
  ChevronRight,
  Sprout,
  X
} from 'lucide-react';

export type PageId = 
  | 'overview'
  | 'live-monitoring'
  | 'ripeness-assessment'
  | 'batches'
  | 'cold-storage'
  | 'shelf-life'
  | 'alerts'
  | 'sensors'
  | 'fruit-catalog'
  | 'analytics'
  | 'settings';

type SidebarUser = { id: number; name: string; email: string; role: 'admin' | 'user' };

interface SidebarProps {
  user: SidebarUser;
  onLogout: () => void;
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  activeAlertCount?: number;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentPage,
  user,
  onLogout,
  onNavigate,
  activeAlertCount = 0,
  mobileOpen,
  onMobileClose
}) => {
  const navSections = [
    {
      title: 'OPERATIONAL TELEMETRY',
      items: [
        { id: 'overview' as PageId, label: 'Overview', icon: LayoutDashboard },
        { id: 'live-monitoring' as PageId, label: 'Live Monitoring', icon: Activity },
        { id: 'ripeness-assessment' as PageId, label: 'Ripeness & AI Quality', icon: ScanEye },
        { id: 'batches' as PageId, label: 'Batch Inventory', icon: Boxes },
        { id: 'cold-storage' as PageId, label: 'Cold Storage Chambers', icon: ThermometerSnowflake },
      ]
    },
    {
      title: 'PREDICTIVE & QUALITY',
      items: [
        { id: 'shelf-life' as PageId, label: 'Shelf-Life Forecasting', icon: Hourglass },
        { 
          id: 'alerts' as PageId, 
          label: 'Anomalies & Alerts', 
          icon: AlertTriangle,
          badge: activeAlertCount > 0 ? activeAlertCount : undefined,
          badgeColor: 'bg-rose-500 text-white'
        },
        { id: 'sensors' as PageId, label: 'IoT Sensor Fleet', icon: Radio },
        { id: 'fruit-catalog' as PageId, label: 'Fruit Catalog & Standards', icon: BookOpen },
      ]
    },
    {
      title: 'MANAGEMENT',
      items: [
        { id: 'analytics' as PageId, label: 'Analytics & Spoilage', icon: BarChart3 },
        { id: 'settings' as PageId, label: 'Facility Settings', icon: Settings },
      ]
    }
  ];

  const userPages: PageId[] = ['overview', 'live-monitoring', 'ripeness-assessment'];
  const visibleSections = navSections
    .map(section => ({
      ...section,
      items: user.role === 'admin' ? section.items : section.items.filter(item => userPages.includes(item.id))
    }))
    .filter(section => section.items.length > 0);

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          id="sidebar-mobile-backdrop"
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
          onClick={onMobileClose}
        />
      )}

      {/* Main Sidebar */}
      <aside
        id="app-sidebar"
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-slate-900 text-slate-300 flex flex-col border-r border-slate-800 transition-transform duration-200 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* App Brand Header */}
        <div className="flex items-center justify-between px-5 h-16 border-b border-slate-800/80 bg-slate-950/40">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-white shadow-md shadow-emerald-950/40">
              <Sprout className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-white text-base tracking-tight">FruitSense</span>
                <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  AI
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Cold Chain Quality Ops</p>
            </div>
          </div>
          <button
            id="btn-close-mobile-sidebar"
            onClick={onMobileClose}
            className="p-1.5 text-slate-400 hover:text-white lg:hidden rounded-lg hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Facility Node Status Pill */}
        <div className="px-4 py-3 border-b border-slate-800/60 bg-slate-950/20">
          <div className="p-2.5 rounded-xl bg-slate-800/50 border border-slate-700/50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <div className="text-[11px]">
                <div className="text-slate-200 font-medium leading-none">Hub #4 - Pacific</div>
                <div className="text-[10px] text-slate-400 mt-0.5">12 Nodes Connected</div>
              </div>
            </div>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-950/60 text-emerald-400 border border-emerald-800/50">
              ONLINE
            </span>
          </div>
        </div>

        {/* Navigation links */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {visibleSections.map((section) => (
            <div key={section.title}>
              <h4 className="px-3 text-[10px] font-bold tracking-wider text-slate-500 uppercase mb-2">
                {section.title}
              </h4>
              <nav className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentPage === item.id;
                  return (
                    <button
                      key={item.id}
                      id={`nav-link-${item.id}`}
                      onClick={() => {
                        onNavigate(item.id);
                        onMobileClose();
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 text-xs font-medium rounded-xl transition-all duration-150 ${
                        isActive
                          ? 'bg-emerald-600 text-white shadow-sm font-semibold'
                          : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                        <span>{item.label}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {item.badge !== undefined && (
                          <span
                            className={`px-1.5 py-0.2 text-[10px] font-bold rounded-full ${
                              item.badgeColor || 'bg-slate-700 text-slate-200'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                        {isActive && <ChevronRight className="w-3.5 h-3.5 text-white/70" />}
                      </div>
                    </button>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>

        {/* Logged-in user profile and logout */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/40">
          <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-800/50 border border-slate-700/70">
            <div className="w-9 h-9 shrink-0 rounded-lg bg-emerald-700/80 text-white font-bold flex items-center justify-center text-xs">
              {user.name.trim().split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase()).join('')}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-100 truncate" title={user.name}>{user.name}</p>
              <p className="text-[10px] text-slate-400 truncate" title={user.email}>{user.email}</p>
              <p className="text-[9px] uppercase tracking-wider font-semibold text-emerald-400">{user.role} · ID #{user.id}</p>
            </div>
            <button type="button" onClick={onLogout} className="shrink-0 rounded-lg border border-slate-600 px-2 py-1.5 text-[10px] font-semibold text-slate-200 hover:bg-slate-700" title="Log out">
              Logout
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
