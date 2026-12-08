import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ExternalLink,
  Maximize2,
  Minimize2,
  Pin,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import type { PortalApp } from '../types/database';

export function AppViewerPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const containerRef = useRef<HTMLDivElement>(null);

  const [app, setApp] = useState<PortalApp | null>(null);
  const [loading, setLoading] = useState(true);
  const [iframeLoading, setIframeLoading] = useState(true);
  const [iframeKey, setIframeKey] = useState(0);
  const [isPinned, setIsPinned] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (!id || !profile) return;
    let mounted = true;

    async function loadApp() {
      setLoading(true);
      const [appRes, pinRes] = await Promise.all([
        supabase
          .from('apps')
          .select('*, category:categories(*)')
          .eq('id', id)
          .single(),
        supabase
          .from('user_pinned_apps')
          .select('app_id')
          .eq('user_id', profile!.id)
          .eq('app_id', id!)
          .maybeSingle(),
      ]);

      if (!mounted) return;
      if (appRes.error || !appRes.data) {
        navigate('/', { replace: true });
        return;
      }

      setApp(appRes.data as PortalApp);
      setIsPinned(Boolean(pinRes.data));
      setLoading(false);
    }

    void loadApp();
    return () => {
      mounted = false;
    };
  }, [id, profile, navigate]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleTogglePin = async () => {
    if (!profile || !app) return;
    const nextPinned = !isPinned;
    setIsPinned(nextPinned);

    if (nextPinned) {
      await supabase.from('user_pinned_apps').insert({
        user_id: profile.id,
        app_id: app.id,
      });
    } else {
      await supabase
        .from('user_pinned_apps')
        .delete()
        .eq('user_id', profile.id)
        .eq('app_id', app.id);
    }
  };

  const handleRefresh = () => {
    setIframeLoading(true);
    setIframeKey((prev) => prev + 1);
  };

  const handleToggleFullscreen = async () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      await containerRef.current.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  };

  if (loading || !app) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-sm font-medium text-emerald-900">กำลังเปิดระบบ...</div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="h-screen flex flex-col bg-slate-100 overflow-hidden">
      {/* Compact Top Toolbar */}
      <header className="h-14 bg-[#0F5132] text-white border-b-2 border-[#D4AF37] px-3 sm:px-4 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs sm:text-sm font-medium transition shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">หน้าหลัก</span>
          </Link>

          <div className="min-w-0">
            <h1 className="font-bold text-sm sm:text-base truncate">
              {app.short_name || app.name}
            </h1>
            {app.category && (
              <p className="text-[11px] text-[#F6EED3] truncate hidden sm:block">
                {app.category.name}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void handleTogglePin()}
            className={`p-2 rounded-lg border transition cursor-pointer ${
              isPinned
                ? 'bg-[#D4AF37] border-[#D4AF37] text-[#0A3622]'
                : 'bg-white/10 border-white/15 text-white hover:bg-white/20'
            }`}
            title={isPinned ? 'เลิกปักหมุด' : 'ปักหมุดระบบนี้'}
          >
            <Pin className={`w-4 h-4 ${isPinned ? 'fill-current' : ''}`} />
          </button>

          <button
            type="button"
            onClick={handleRefresh}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 transition cursor-pointer"
            title="โหลดหน้านี้ใหม่"
          >
            <RefreshCw className={`w-4 h-4 ${iframeLoading ? 'animate-spin' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => void handleToggleFullscreen()}
            className="hidden sm:inline-flex p-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 transition cursor-pointer"
            title={isFullscreen ? 'ออกจากโหมดเต็มจอ' : 'เต็มจอ'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          <a
            href={app.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D4AF37] hover:bg-[#B08D26] text-[#0A3622] font-semibold text-xs sm:text-sm transition"
          >
            <ExternalLink className="w-4 h-4" />
            <span className="hidden sm:inline">เปิดแท็บใหม่</span>
          </a>
        </div>
      </header>

      {/* Embedded Iframe Area */}
      <div className="relative flex-1 bg-white">
        {iframeLoading && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-50/95 gap-3">
            <div className="w-10 h-10 rounded-full border-4 border-emerald-200 border-t-[#0F5132] animate-spin" />
            <p className="text-sm font-medium text-slate-700">
              กำลังโหลด {app.short_name || app.name}...
            </p>
            <p className="text-xs text-slate-500">
              หากระบบไม่แสดงผล สามารถกดปุ่ม "เปิดแท็บใหม่" ที่มุมขวาบนได้
            </p>
          </div>
        )}

        <iframe
          key={iframeKey}
          src={app.url}
          title={app.name}
          onLoad={() => setIframeLoading(false)}
          className="w-full h-full border-0"
          allow="geolocation; clipboard-write; fullscreen"
        />
      </div>
    </div>
  );
}
