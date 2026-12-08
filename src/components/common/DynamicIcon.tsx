import {
  BarChart3,
  Building2,
  CloudRain,
  FileText,
  Folder,
  Globe,
  HeartHandshake,
  Lightbulb,
  MapPin,
  ShieldAlert,
  Users,
  Wallet,
  Waves,
  Wrench,
  type LucideProps,
} from 'lucide-react';
import type { ComponentType } from 'react';

const ICON_MAP: Record<string, ComponentType<LucideProps>> = {
  Globe,
  Waves,
  CloudRain,
  HeartHandshake,
  Lightbulb,
  Building2,
  FileText,
  ShieldAlert,
  BarChart3,
  MapPin,
  Users,
  Wallet,
  Wrench,
  Folder,
};

interface DynamicIconProps extends Omit<LucideProps, 'name'> {
  name?: string | null;
}

export function DynamicIcon({ name, ...props }: DynamicIconProps) {
  const IconComponent = (name && ICON_MAP[name]) || Globe;
  return <IconComponent {...props} />;
}
