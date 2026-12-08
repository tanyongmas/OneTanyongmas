import { useCallback, useEffect, useState } from 'react';
import { AppWindow, FolderKanban, Users } from 'lucide-react';
import { PortalHeader } from '../components/layout/PortalHeader';
import { AppsTab } from '../components/admin/AppsTab';
import { CategoriesTab } from '../components/admin/CategoriesTab';
import { UsersTab } from '../components/admin/UsersTab';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import type { Category, PortalApp, Profile } from '../types/database';

type AdminTab = 'apps' | 'categories' | 'users';

export function AdminPage() {
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('apps');
  const [apps, setApps] = useState<PortalApp[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    const [appsRes, catsRes, usersRes] = await Promise.all([
      supabase
        .from('apps')
        .select('*, category:categories(*)')
        .order('sort_order', { ascending: true }),
      supabase.from('categories').select('*').order('sort_order', { ascending: true }),
      supabase.from('profiles').select('*').order('created_at', { ascending: true }),
    ]);

    if (appsRes.data) setApps(appsRes.data as PortalApp[]);
    if (catsRes.data) setCategories(catsRes.data as Category[]);
    if (usersRes.data) setUsers(usersRes.data as Profile[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    void fetchAll();
  }, [fetchAll]);

  const tabs: { id: AdminTab; label: string; icon: typeof AppWindow }[] = [
    { id: 'apps', label: 'จัดการเว็บแอป', icon: AppWindow },
    { id: 'categories', label: 'หมวดหมู่ / กอง', icon: FolderKanban },
    { id: 'users', label: 'ผู้ใช้งานและสิทธิ์', icon: Users },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PortalHeader />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">ศูนย์จัดการระบบ (Admin Panel)</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            บริหารจัดการรายการเว็บแอป หมวดหมู่ตามกอง/ภารกิจ และสิทธิ์ผู้ใช้งาน
          </p>
        </div>

        {/* Tab Bar */}
        <div className="flex items-center gap-2 border-b border-slate-200 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 whitespace-nowrap transition cursor-pointer ${
                  active
                    ? 'border-[#0F5132] text-[#0F5132]'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-slate-500">กำลังโหลดข้อมูล...</div>
        ) : (
          <>
            {activeTab === 'apps' && (
              <AppsTab apps={apps} categories={categories} onRefresh={fetchAll} />
            )}
            {activeTab === 'categories' && (
              <CategoriesTab categories={categories} onRefresh={fetchAll} />
            )}
            {activeTab === 'users' && profile && (
              <UsersTab users={users} currentUserId={profile.id} onRefresh={fetchAll} />
            )}
          </>
        )}
      </main>
    </div>
  );
}
