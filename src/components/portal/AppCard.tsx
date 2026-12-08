import { ExternalLink, MonitorPlay, Pin } from 'lucide-react';
import { DynamicIcon } from '../common/DynamicIcon';
import type { PortalApp } from '../../types/database';

interface AppCardProps {
  app: PortalApp;
  isPinned: boolean;
  onTogglePin: (appId: string) => void;
  onOpen: (app: PortalApp) => void;
}

export function AppCard({ app, isPinned, onTogglePin, onOpen }: AppCardProps) {
  const categoryColor = app.category?.color || '#0F5132';

  return (
    <div className="group relative bg-white rounded-2xl border border-slate-200 hover:border-[#0F5132]/40 shadow-sm hover:shadow-lg transition-all duration-200 flex flex-col overflow-hidden">
      {/* Top accent line */}
      <div
        className="h-1.5 w-full"
        style={{ backgroundColor: categoryColor }}
      />

      <div className="p-5 flex-1 flex flex-col">
        {/* Icon + Pin Button */}
        <div className="flex items-start justify-between gap-3 mb-3.5">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-sm"
            style={{
              backgroundColor: `${categoryColor}15`,
              color: categoryColor,
            }}
          >
            <DynamicIcon name={app.icon} className="w-6 h-6" />
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onTogglePin(app.id);
            }}
            className={`p-2 rounded-xl border transition cursor-pointer ${
              isPinned
                ? 'bg-[#F6EED3] border-[#D4AF37] text-[#B08D26]'
                : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-[#B08D26] hover:border-[#D4AF37]/60'
            }`}
            title={isPinned ? 'เลิกปักหมุด' : 'ปักหมุดระบบนี้'}
            aria-label={isPinned ? 'เลิกปักหมุด' : 'ปักหมุดระบบนี้'}
          >
            <Pin className={`w-4 h-4 ${isPinned ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Category pill */}
        {app.category && (
          <div className="mb-2">
            <span
              className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
              style={{
                backgroundColor: `${categoryColor}15`,
                color: categoryColor,
              }}
            >
              {app.category.name}
            </span>
          </div>
        )}

        {/* Title & Description */}
        <h3 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-[#0F5132] transition leading-snug">
          {app.short_name || app.name}
        </h3>
        {app.short_name && app.short_name !== app.name && (
          <p className="text-xs font-medium text-slate-500 mt-0.5 line-clamp-1">
            {app.name}
          </p>
        )}
        <p className="text-sm text-slate-600 mt-2 line-clamp-2 flex-1 leading-relaxed">
          {app.description || 'คลิกเพื่อเข้าใช้งานระบบ'}
        </p>

        {/* Action Button */}
        <button
          type="button"
          onClick={() => onOpen(app)}
          className="mt-4 w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-50 hover:bg-[#0F5132] text-[#0F5132] hover:text-white font-semibold text-sm border border-emerald-200/80 hover:border-[#0F5132] transition cursor-pointer"
        >
          {app.open_mode === 'iframe' ? (
            <>
              <MonitorPlay className="w-4 h-4" />
              <span>เปิดใช้งานระบบ</span>
            </>
          ) : (
            <>
              <ExternalLink className="w-4 h-4" />
              <span>เปิดในแท็บใหม่</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
