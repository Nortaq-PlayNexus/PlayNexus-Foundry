import {
  Compass,
  Hammer,
  Import,
  LayoutDashboard,
  LayoutTemplate,
  Library,
  Settings,
  Stethoscope,
} from 'lucide-react';

export interface NavItem {
  label: string;
  path: string;
  icon: typeof Compass;
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard },
  { label: 'Forge', path: '/forge', icon: Hammer },
  { label: 'Templates', path: '/templates', icon: LayoutTemplate },
  { label: 'Saved Forges', path: '/library', icon: Library },
  { label: 'Import', path: '/import', icon: Import },
  { label: 'Diagnostics', path: '/diagnostics', icon: Stethoscope },
  { label: 'Settings', path: '/settings', icon: Settings },
];

export const COMPANION_ITEMS: NavItem[] = [
  { label: 'PlayNexus Docs', path: 'https://docs.playnexus.dev', icon: Compass },
];
