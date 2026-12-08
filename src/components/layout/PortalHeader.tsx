import { Link, useLocation } from 'react-router-dom';
import { LogOut, Settings, LayoutGrid } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { ROLE_LABELS } from '../../lib/constants';

export function PortalHeader() {
  const { profile, signOut } = useAuth();
  const location = useLocation();
  const isAdminPage = location.pathname.startsWith('/admin');

  return (
    <header className="sticky top-0 z-30 bg-[#0F5132] text-white border-b-2 border-[#D4AF37] shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-full bg-white p-1 border border-[#D4AF37] shrink-0 flex items-center justify-center">
            <img
              src="/logo.png"
              alt="เทศบาลตำบลตันหยงมัส"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <div className="font-bold text-base sm:text-lg leading-tight truncate flex items-center gap-2">
              <span>OneTanyongmas</span>
            </div>
            <p className="text-[11px] sm:text-xs text-emerald-100/90 truncate">
              เทศบาลตำบลตันหยงมัส
            </p>
          </div>
        </Link>

        {/* Actions & User */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {profile && (
            <div className="hidden md:flex flex-col items-end text-right mr-1">
              <span className="text-sm font-semibold leading-tight">
                {profile.full_name}
              </span>
              <span className="text-[11px] text-[#F6EED3] font-medium">
                {profile.position_title || ROLE_LABELS[profile.role]}
              </span>
            </div>
          )}

          {profile?.role === 'admin' && (
            <Link
              to={isAdminPage ? '/' : '/admin'}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs sm:text-sm font-medium transition"
            >
              {isAdminPage ? (
                <>
                  <LayoutGrid className="w-4 h-4 text-[#D4AF37]" />
                  <span>หน้าหลัก</span>
                </>
              ) : (
                <>
                  <Settings className="w-4 h-4 text-[#D4AF37]" />
                  <span className="hidden sm:inline">จัดการระบบ</span>
                </>
              )}
            </Link>
          )}

          <button
            type="button"
            onClick={() => void signOut()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-red-600/80 border border-white/15 text-xs sm:text-sm font-medium transition cursor-pointer"
            title="ออกจากระบบ"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">ออกจากระบบ</span>
          </button>
        </div>
      </div>
    </header>
  );
}
