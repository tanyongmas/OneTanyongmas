import { useState, type FormEvent } from 'react';
import { Edit2, Plus, Trash2, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { ALL_ROLES, AVAILABLE_ICONS, ROLE_LABELS } from '../../lib/constants';
import { DynamicIcon } from '../common/DynamicIcon';
import type { Category, OpenMode, PortalApp, UserRole } from '../../types/database';

interface AppsTabProps {
  apps: PortalApp[];
  categories: Category[];
  onRefresh: () => Promise<void>;
}

interface AppFormState {
  id?: string;
  category_id: string;
  name: string;
  short_name: string;
  description: string;
  url: string;
  icon: string;
  open_mode: OpenMode;
  allowed_roles: UserRole[];
  is_active: boolean;
  sort_order: number;
}

const EMPTY_FORM: AppFormState = {
  category_id: '',
  name: '',
  short_name: '',
  description: '',
  url: '',
  icon: 'Globe',
  open_mode: 'iframe',
  allowed_roles: ['admin', 'mayor', 'deputy_mayor'],
  is_active: true,
  sort_order: 1,
};

export function AppsTab({ apps, categories, onRefresh }: AppsTabProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<AppFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setForm({
      ...EMPTY_FORM,
      category_id: categories[0]?.id ?? '',
      sort_order: apps.length + 1,
    });
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (app: PortalApp) => {
    setForm({
      id: app.id,
      category_id: app.category_id ?? '',
      name: app.name,
      short_name: app.short_name,
      description: app.description,
      url: app.url,
      icon: app.icon,
      open_mode: app.open_mode,
      allowed_roles: app.allowed_roles,
      is_active: app.is_active,
      sort_order: app.sort_order,
    });
    setError(null);
    setModalOpen(true);
  };

  const toggleRole = (role: UserRole) => {
    setForm((prev) => {
      const exists = prev.allowed_roles.includes(role);
      const next = exists
        ? prev.allowed_roles.filter((r) => r !== role)
        : [...prev.allowed_roles, role];
      return { ...prev, allowed_roles: next };
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (form.allowed_roles.length === 0) {
      setError('กรุณาเลือกสิทธิ์ที่เข้าถึงได้อย่างน้อย 1 ตำแหน่ง');
      return;
    }

    setSaving(true);
    const payload = {
      category_id: form.category_id || null,
      name: form.name.trim(),
      short_name: form.short_name.trim(),
      description: form.description.trim(),
      url: form.url.trim(),
      icon: form.icon,
      open_mode: form.open_mode,
      allowed_roles: form.allowed_roles,
      is_active: form.is_active,
      sort_order: Number(form.sort_order) || 0,
    };

    const res = form.id
      ? await supabase.from('apps').update(payload).eq('id', form.id)
      : await supabase.from('apps').insert(payload);

    setSaving(false);
    if (res.error) {
      setError(res.error.message);
      return;
    }

    setModalOpen(false);
    await onRefresh();
  };

  const handleDelete = async (app: PortalApp) => {
    if (!window.confirm(`ต้องการลบระบบ "${app.short_name || app.name}" ใช่หรือไม่?`)) {
      return;
    }
    await supabase.from('apps').delete().eq('id', app.id);
    await onRefresh();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900">
          รายการเว็บแอปพลิเคชัน ({apps.length})
        </h2>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F5132] hover:bg-[#0A3622] text-white text-sm font-semibold transition cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#D4AF37]" />
          <span>เพิ่มระบบใหม่</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
              <tr>
                <th className="px-4 py-3">ระบบ</th>
                <th className="px-4 py-3">หมวดหมู่</th>
                <th className="px-4 py-3">การเปิด</th>
                <th className="px-4 py-3">สิทธิ์ที่เห็น</th>
                <th className="px-4 py-3">สถานะ</th>
                <th className="px-4 py-3 text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {apps.map((app) => (
                <tr key={app.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-emerald-50 text-[#0F5132] flex items-center justify-center shrink-0">
                        <DynamicIcon name={app.icon} className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-900">
                          {app.short_name || app.name}
                        </div>
                        <div className="text-xs text-slate-500 truncate max-w-xs">
                          {app.url}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {app.category?.name || '-'}
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-medium">
                      {app.open_mode === 'iframe' ? 'ในแอป (Iframe)' : 'แท็บใหม่'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {app.allowed_roles.map((r) => (
                        <span
                          key={r}
                          className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-medium"
                        >
                          {ROLE_LABELS[r]}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        app.is_active
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {app.is_active ? 'เปิดใช้งาน' : 'ปิดชั่วคราว'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEdit(app)}
                      className="p-1.5 text-slate-500 hover:text-[#0F5132] cursor-pointer"
                      title="แก้ไข"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(app)}
                      className="p-1.5 text-slate-500 hover:text-red-600 ml-1 cursor-pointer"
                      title="ลบ"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-900">
                {form.id ? 'แก้ไขเว็บแอป' : 'เพิ่มเว็บแอปใหม่'}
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
                <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs font-medium">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">ชื่อย่อ (แสดงในการ์ด)</label>
                  <input
                    type="text"
                    required
                    value={form.short_name}
                    onChange={(e) => setForm({ ...form, short_name: e.target.value })}
                    placeholder="เช่น เฝ้าน้ำหยงมัส"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#0F5132] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">หมวดหมู่</label>
                  <select
                    value={form.category_id}
                    onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#0F5132] focus:outline-none"
                  >
                    <option value="">-- ไม่ระบุ --</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">ชื่อเต็มระบบ</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#0F5132] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">URL เว็บแอป</label>
                <input
                  type="url"
                  required
                  value={form.url}
                  onChange={(e) => setForm({ ...form, url: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#0F5132] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">คำอธิบาย</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#0F5132] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">ไอคอน</label>
                  <select
                    value={form.icon}
                    onChange={(e) => setForm({ ...form, icon: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#0F5132] focus:outline-none"
                  >
                    {AVAILABLE_ICONS.map((icon) => (
                      <option key={icon} value={icon}>
                        {icon}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">รูปแบบการเปิด</label>
                  <select
                    value={form.open_mode}
                    onChange={(e) => setForm({ ...form, open_mode: e.target.value as OpenMode })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#0F5132] focus:outline-none"
                  >
                    <option value="iframe">เปิดในแอป (Iframe)</option>
                    <option value="new_tab">เปิดแท็บใหม่</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">ลำดับแสดงผล</label>
                  <input
                    type="number"
                    value={form.sort_order}
                    onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#0F5132] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-2">สิทธิ์ที่สามารถเข้าถึงได้</label>
                <div className="flex flex-wrap gap-3">
                  {ALL_ROLES.map((role) => (
                    <label key={role} className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.allowed_roles.includes(role)}
                        onChange={() => toggleRole(role)}
                        className="rounded text-[#0F5132] focus:ring-[#0F5132]"
                      />
                      <span>{ROLE_LABELS[role]}</span>
                    </label>
                  ))}
                </div>
              </div>

              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                  className="rounded text-[#0F5132] focus:ring-[#0F5132]"
                />
                <span className="font-medium text-slate-700">เปิดใช้งานระบบนี้</span>
              </label>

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
