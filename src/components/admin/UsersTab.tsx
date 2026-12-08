import { useState, type FormEvent } from 'react';
import { Edit2, Plus, Trash2, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { ALL_ROLES, ROLE_BADGE_CLASSES, ROLE_LABELS } from '../../lib/constants';
import type { Profile, UserRole } from '../../types/database';

interface UsersTabProps {
  users: Profile[];
  currentUserId: string;
  onRefresh: () => Promise<void>;
}

interface UserFormState {
  id?: string;
  username: string;
  password: string;
  full_name: string;
  position_title: string;
  role: UserRole;
  is_active: boolean;
}

const EMPTY_FORM: UserFormState = {
  username: '',
  password: '',
  full_name: '',
  position_title: '',
  role: 'deputy_mayor',
  is_active: true,
};

export function UsersTab({ users, currentUserId, onRefresh }: UsersTabProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<UserFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (u: Profile) => {
    setForm({
      id: u.id,
      username: u.username,
      password: '',
      full_name: u.full_name,
      position_title: u.position_title,
      role: u.role,
      is_active: u.is_active,
    });
    setError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!form.id && form.password.trim().length < 6) {
      setError('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร');
      return;
    }

    setSaving(true);
    const body = form.id
      ? {
          action: 'update',
          user_id: form.id,
          full_name: form.full_name.trim(),
          position_title: form.position_title.trim(),
          role: form.role,
          is_active: form.is_active,
          new_password: form.password.trim() || undefined,
        }
      : {
          action: 'create',
          username: form.username.trim().toLowerCase(),
          password: form.password.trim(),
          full_name: form.full_name.trim(),
          position_title: form.position_title.trim(),
          role: form.role,
        };

    const { data, error: fnErr } = await supabase.functions.invoke('admin-manage-users', {
      body,
    });

    setSaving(false);

    if (fnErr || data?.error) {
      setError(
        data?.error ||
          fnErr?.message ||
          'ไม่สามารถเชื่อมต่อ Edge Function (admin-manage-users) ได้ กรุณาตรวจสอบว่า Deploy Edge Function แล้ว'
      );
      return;
    }

    setModalOpen(false);
    await onRefresh();
  };

  const handleDelete = async (u: Profile) => {
    if (u.id === currentUserId) {
      window.alert('ไม่สามารถลบบัญชีของตัวเองที่กำลังใช้งานอยู่ได้');
      return;
    }
    if (!window.confirm(`ต้องการลบบัญชีผู้ใช้ "${u.username}" (${u.full_name}) ใช่หรือไม่?`)) {
      return;
    }

    const { data, error: fnErr } = await supabase.functions.invoke('admin-manage-users', {
      body: { action: 'delete', user_id: u.id },
    });

    if (fnErr || data?.error) {
      window.alert(data?.error || fnErr?.message || 'ลบผู้ใช้ไม่สำเร็จ');
      return;
    }

    await onRefresh();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900">
          ผู้ใช้งานและสิทธิ์ ({users.length})
        </h2>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F5132] hover:bg-[#0A3622] text-white text-sm font-semibold transition cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#D4AF37]" />
          <span>เพิ่มผู้ใช้งาน</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
              <tr>
                <th className="px-4 py-3">Username</th>
                <th className="px-4 py-3">ชื่อ-นามสกุล</th>
                <th className="px-4 py-3">ตำแหน่ง</th>
                <th className="px-4 py-3">สิทธิ์ (Role)</th>
                <th className="px-4 py-3">สถานะ</th>
                <th className="px-4 py-3 text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-mono font-semibold text-slate-900">
                    {u.username}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900">{u.full_name}</td>
                  <td className="px-4 py-3 text-slate-600">{u.position_title || '-'}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                        ROLE_BADGE_CLASSES[u.role]
                      }`}
                    >
                      {ROLE_LABELS[u.role]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        u.is_active
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {u.is_active ? 'ปกติ' : 'ระงับ'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEdit(u)}
                      className="p-1.5 text-slate-500 hover:text-[#0F5132] cursor-pointer"
                      title="แก้ไข"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    {u.id !== currentUserId && (
                      <button
                        type="button"
                        onClick={() => void handleDelete(u)}
                        className="p-1.5 text-slate-500 hover:text-red-600 ml-1 cursor-pointer"
                        title="ลบ"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-900">
                {form.id ? 'แก้ไขข้อมูลผู้ใช้งาน' : 'เพิ่มผู้ใช้งานใหม่'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-sm">
              {error && (
                <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs font-medium leading-relaxed">
                  {error}
                </div>
              )}

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  ชื่อผู้ใช้งาน (Username)
                </label>
                <input
                  type="text"
                  required
                  disabled={Boolean(form.id)}
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  placeholder="เช่น mayor, deputy1"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 disabled:bg-slate-100 focus:ring-2 focus:ring-[#0F5132] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {form.id ? 'รหัสผ่านใหม่ (เว้นว่างหากไม่เปลี่ยน)' : 'รหัสผ่าน (อย่างน้อย 6 ตัวอักษร)'}
                </label>
                <input
                  type="password"
                  required={!form.id}
                  minLength={form.id ? undefined : 6}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#0F5132] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">ชื่อ-นามสกุล</label>
                <input
                  type="text"
                  required
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#0F5132] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">ชื่อตำแหน่ง</label>
                <input
                  type="text"
                  value={form.position_title}
                  onChange={(e) => setForm({ ...form, position_title: e.target.value })}
                  placeholder="เช่น นายกเทศมนตรีตำบลตันหยงมัส"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#0F5132] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">สิทธิ์ (Role)</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#0F5132] focus:outline-none"
                >
                  {ALL_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {ROLE_LABELS[r]}
                    </option>
                  ))}
                </select>
              </div>

              {form.id && (
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                    className="rounded text-[#0F5132] focus:ring-[#0F5132]"
                  />
                  <span className="font-medium text-slate-700">เปิดใช้งานบัญชีนี้</span>
                </label>
              )}

              <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-medium cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-[#0F5132] hover:bg-[#0A3622] text-white font-semibold disabled:opacity-60 cursor-pointer"
                >
                  {saving ? 'กำลังบันทึก...' : 'บันทึก'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
