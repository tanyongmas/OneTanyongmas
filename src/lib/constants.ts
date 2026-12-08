import type { UserRole } from '../types/database';

export const INTERNAL_EMAIL_DOMAIN = 'onetanyongmas.internal';

export function usernameToInternalEmail(usernameOrEmail: string): string {
  const clean = usernameOrEmail.trim().toLowerCase();
  if (!clean) return '';
  return clean.includes('@') ? clean : `${clean}@${INTERNAL_EMAIL_DOMAIN}`;
}

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'ผู้ดูแลระบบ',
  mayor: 'นายกเทศมนตรี',
  deputy_mayor: 'รองนายกเทศมนตรี',
};

export const ROLE_BADGE_CLASSES: Record<UserRole, string> = {
  admin: 'bg-amber-100 text-amber-800 border-amber-200',
  mayor: 'bg-emerald-100 text-emerald-900 border-emerald-200',
  deputy_mayor: 'bg-teal-100 text-teal-800 border-teal-200',
};

export const ALL_ROLES: UserRole[] = ['admin', 'mayor', 'deputy_mayor'];

export const AVAILABLE_ICONS = [
  'Globe',
  'Waves',
  'CloudRain',
  'HeartHandshake',
  'Lightbulb',
  'Building2',
  'FileText',
  'ShieldAlert',
  'BarChart3',
  'MapPin',
  'Users',
  'Wallet',
  'Wrench',
  'Folder',
] as const;
