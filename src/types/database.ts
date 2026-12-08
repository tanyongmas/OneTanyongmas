export type UserRole = 'admin' | 'mayor' | 'deputy_mayor';

export type OpenMode = 'iframe' | 'new_tab';

export interface Profile {
  id: string;
  username: string;
  full_name: string;
  position_title: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  sort_order: number;
  created_at: string;
}

export interface PortalApp {
  id: string;
  category_id: string | null;
  name: string;
  short_name: string;
  description: string;
  url: string;
  icon: string;
  open_mode: OpenMode;
  allowed_roles: UserRole[];
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  category?: Category | null;
}

export interface UserPinnedApp {
  user_id: string;
  app_id: string;
  pinned_at: string;
}
