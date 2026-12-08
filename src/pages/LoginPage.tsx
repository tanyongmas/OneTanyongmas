import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, LogIn, User, AlertTriangle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { isSupabaseConfigured } from '../lib/supabase';

export function LoginPage() {
  const { session, profile, signInWithUsername } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (session && profile?.is_active) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const { error: signInError } = await signInWithUsername(username, password);
    setSubmitting(false);

    if (signInError) {
      setError(signInError);
      return;
    }

    navigate('/', { replace: true });
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-gradient-to-br from-[#0A3622] via-[#0F5132] to-[#146c43] px-4 py-8">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border-t-4 border-[#D4AF37] overflow-hidden">
        {/* Header Branding */}
        <div className="px-6 pt-8 pb-6 text-center bg-gradient-to-b from-emerald-50/70 to-white border-b border-slate-100">
          <div className="mx-auto w-24 h-24 rounded-full bg-white shadow-md border-2 border-[#D4AF37]/60 flex items-center justify-center p-2 mb-4">
            <img
              src="/logo.png"
              alt="ตราเทศบาลตำบลตันหยงมัส"
              className="w-full h-full object-contain"
            />
          </div>
          <h1 className="text-2xl font-bold text-[#0F5132] tracking-tight">
            OneTanyongmas
          </h1>
          <p className="text-sm font-medium text-slate-600 mt-1">
            ศูนย์รวมระบบสารสนเทศสำหรับผู้บริหาร
          </p>
          <p className="text-xs text-[#B08D26] font-semibold mt-0.5">
            เทศบาลตำบลตันหยงมัส
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">
          {!isSupabaseConfigured && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs leading-relaxed">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong>ยังไม่ได้ตั้งค่าการเชื่อมต่อ Supabase:</strong> กรุณาสร้างไฟล์{' '}
                <code className="bg-amber-100 px-1 rounded">.env</code> จาก{' '}
                <code className="bg-amber-100 px-1 rounded">.env.example</code> และใส่{' '}
                <code className="bg-amber-100 px-1 rounded">VITE_SUPABASE_URL</code> กับ{' '}
                <code className="bg-amber-100 px-1 rounded">VITE_SUPABASE_ANON_KEY</code>
              </div>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium text-center">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="username"
              className="block text-sm font-semibold text-slate-700 mb-1.5"
            >
              ชื่อผู้ใช้งาน (Username)
            </label>
            <div className="relative">
              <User className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="username"
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="เช่น mayor, deputy1, admin"
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F5132] focus:border-[#0F5132] transition"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-semibold text-slate-700 mb-1.5"
            >
              รหัสผ่าน (Password)
            </label>
            <div className="relative">
              <Lock className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="กรอกรหัสผ่าน"
                className="w-full pl-11 pr-11 py-3 rounded-xl border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F5132] focus:border-[#0F5132] transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
                aria-label={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-[#0F5132] hover:bg-[#0A3622] active:scale-[0.99] text-white font-semibold shadow-lg shadow-emerald-950/20 disabled:opacity-60 transition cursor-pointer"
          >
            <LogIn className="w-5 h-5 text-[#D4AF37]" />
            <span>{submitting ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}</span>
          </button>
        </form>
      </div>

      <p className="mt-6 text-xs text-emerald-100/80 text-center">
        © {new Date().getFullYear()} เทศบาลตำบลตันหยงมัส · Executive Portal
      </p>
    </div>
  );
}
