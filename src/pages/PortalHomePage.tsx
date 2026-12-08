import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutGrid, Pin, Search, X } from 'lucide-react';
import { PortalHeader } from '../components/layout/PortalHeader';
import { AppCard } from '../components/portal/AppCard';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { ROLE_LABELS } from '../lib/constants';
import type { Category, PortalApp } from '../types/database';

export function PortalHomePage() {
  const { profile } = useAuth();
  const navigate = useNavigate();

  const [apps, setApps] = useState<PortalApp[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [pinnedIds, setPinnedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');

  const fetchData = useCallback(async () => {
    if (!profile) return;
    setLoading(true);

    const [appsRes, catsRes, pinsRes] = await Promise.all([
      supabase
        .from('apps')
        .select('*, category:categories(*)')
        .eq('is_active', true)
        .order('sort_order', { ascending: true }),
      supabase
        .from('categories')
        .select('*')
        .order('sort_order', { ascending: true }),
      supabase
        .from('user_pinned_apps')
        .select('app_id')
        .eq('user_id', profile.id),
    ]);

    if (appsRes.data) {
      setApps(appsRes.data as PortalApp[]);
    }
    if (catsRes.data) {
      setCategories(catsRes.data as Category[]);
    }
    if (pinsRes.data) {
      setPinnedIds(new Set(pinsRes.data.map((p) => p.app_id)));
    }
    setLoading(false);
  }, [profile]);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const handleTogglePin = async (appId: string) => {
    if (!profile) return;
    const isCurrentlyPinned = pinnedIds.has(appId);

    // Optimistic update
    setPinnedIds((prev) => {
      const next = new Set(prev);
      if (isCurrentlyPinned) {
        next.delete(appId);
      } else {
        next.add(appId);
      }
      return next;
    });

    if (isCurrentlyPinned) {
      await supabase
        .from('user_pinned_apps')
        .delete()
        .eq('user_id', profile.id)
        .eq('app_id', appId);
    } else {
      await supabase.from('user_pinned_apps').insert({
        user_id: profile.id,
        app_id: appId,
      });
    }
  };

  const handleOpenApp = (app: PortalApp) => {
    if (profile) {
      void supabase.from('access_logs').insert({
        user_id: profile.id,
        app_id: app.id,
        action: 'open_app',
      });
    }

    if (app.open_mode === 'new_tab') {
      window.open(app.url, '_blank', 'noopener,noreferrer');
      return;
    }

    navigate(`/app/${app.id}`);
  };

  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return apps.filter((app) => {
      const matchesCategory =
        selectedCategoryId === 'all' || app.category_id === selectedCategoryId;
      if (!matchesCategory) return false;

      if (!q) return true;
      return (
        app.name.toLowerCase().includes(q) ||
        app.short_name.toLowerCase().includes(q) ||
        app.description.toLowerCase().includes(q) ||
        (app.category?.name.toLowerCase().includes(q) ?? false)
      );
    });
  }, [apps, searchQuery, selectedCategoryId]);

  const pinnedApps = useMemo(
    () => filteredApps.filter((app) => pinnedIds.has(app.id)),
    [filteredApps, pinnedIds]
  );

  const regularApps = useMemo(
    () => filteredApps.filter((app) => !pinnedIds.has(app.id)),
    [filteredApps, pinnedIds]
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PortalHeader />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Executive Greeting Banner */}
        <section className="bg-gradient-to-r from-[#0F5132] to-[#146c43] rounded-2xl p-5 sm:p-6 text-white shadow-md border-b-4 border-[#D4AF37]">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-xs sm:text-sm text-[#F6EED3] font-medium">
                ยินดีต้อนรับสู่ศูนย์รวมระบบผู้บริหาร
              </p>
              <h1 className="text-xl sm:text-2xl font-bold mt-0.5">
                สวัสดี, {profile?.full_name}
              </h1>
              <p className="text-xs sm:text-sm text-emerald-100 mt-1">
                {profile?.position_title || (profile ? ROLE_LABELS[profile.role] : '')} · เทศบาลตำบลตันหยงมัส
              </p>
            </div>
            <div className="flex items-center gap-3 bg-white/10 border border-white/15 rounded-xl px-4 py-2.5 self-start sm:self-auto">
              <LayoutGrid className="w-5 h-5 text-[#D4AF37]" />
              <div>
                <div className="text-lg font-bold leading-none">{apps.length}</div>
                <div className="text-[11px] text-emerald-100 mt-0.5">ระบบที่พร้อมใช้งาน</div>
              </div>
            </div>
          </div>
        </section>

        {/* Search & Category Filter */}
        <section className="space-y-4">
          <div className="relative">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาระบบงาน เช่น น้ำท่วม, ผู้พิการ, ไฟสาธารณะ, กองช่าง..."
              className="w-full pl-12 pr-10 py-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F5132] focus:border-[#0F5132]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label="ล้างคำค้นหา"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedCategoryId('all')}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition cursor-pointer ${
                selectedCategoryId === 'all'
                  ? 'bg-[#0F5132] text-white shadow-sm'
                  : 'bg-white text-slate-700 border border-slate-200 hover:border-[#0F5132]/40'
              }`}
            >
              ทั้งหมด ({apps.length})
            </button>
            {categories.map((cat) => {
              const count = apps.filter((a) => a.category_id === cat.id).length;
              if (count === 0) return null;
              const isSelected = selectedCategoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategoryId(cat.id)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition cursor-pointer ${
                    isSelected
                      ? 'bg-[#0F5132] text-white shadow-sm'
                      : 'bg-white text-slate-700 border border-slate-200 hover:border-[#0F5132]/40'
                  }`}
                >
                  {cat.name} ({count})
                </button>
              );
            })}
          </div>
        </section>

        {/* Loading State */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-56 bg-white rounded-2xl border border-slate-200 animate-pulse p-5"
              />
            ))}
          </div>
        ) : filteredApps.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <p className="text-slate-600 font-medium">
              ไม่พบระบบที่ตรงกับเงื่อนไขการค้นหา
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategoryId('all');
              }}
              className="mt-3 text-sm font-semibold text-[#0F5132] hover:underline cursor-pointer"
            >
              แสดงระบบทั้งหมด
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Pinned Apps Section */}
            {pinnedApps.length > 0 && (
              <section className="space-y-3.5">
                <div className="flex items-center gap-2">
                  <Pin className="w-4 h-4 text-[#B08D26] fill-current" />
                  <h2 className="text-base sm:text-lg font-bold text-slate-900">
                    ระบบที่ปักหมุดไว้ ({pinnedApps.length})
                  </h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {pinnedApps.map((app) => (
                    <AppCard
                      key={app.id}
                      app={app}
                      isPinned={true}
                      onTogglePin={(id) => void handleTogglePin(id)}
                      onOpen={handleOpenApp}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* All / Remaining Apps Section */}
            {regularApps.length > 0 && (
              <section className="space-y-3.5">
                <h2 className="text-base sm:text-lg font-bold text-slate-900">
                  {pinnedApps.length > 0
                    ? `ระบบงานอื่น ๆ (${regularApps.length})`
                    : `ระบบงานทั้งหมด (${regularApps.length})`}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {regularApps.map((app) => (
                    <AppCard
                      key={app.id}
                      app={app}
                      isPinned={false}
                      onTogglePin={(id) => void handleTogglePin(id)}
                      onOpen={handleOpenApp}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
