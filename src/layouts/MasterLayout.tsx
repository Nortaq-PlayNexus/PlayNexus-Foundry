import { NavLink, Outlet } from 'react-router-dom';
import { Hammer, Moon, Sun, Monitor } from 'lucide-react';
import { cn } from '@/lib/utils';
import { NAV_ITEMS, COMPANION_ITEMS } from '@/core/navigation';
import { useTheme, type ThemeMode } from '@/core/theme';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

function BrandMark() {
  return (
    <div className="flex items-center gap-3 px-2 py-4">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-gradient shadow-md">
        <Hammer className="h-5 w-5 text-white" />
      </div>
      <div className="leading-tight">
        <div className="font-display text-sm font-bold tracking-tight">PlayNexus</div>
        <div className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
          Foundry
        </div>
      </div>
    </div>
  );
}

function ThemeControl() {
  const { theme, setTheme } = useTheme();
  const options: Array<{ value: ThemeMode; label: string; icon: typeof Sun }> = [
    { value: 'system', label: 'System', icon: Monitor },
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark', icon: Moon },
  ];
  const active = options.find((option) => option.value === theme);
  const ActiveIcon = active?.icon ?? Monitor;

  return (
    <Select value={theme} onValueChange={(value) => setTheme(value as ThemeMode)}>
      <SelectTrigger aria-label="Theme" className="h-9 w-full justify-between">
        <span className="flex items-center gap-2">
          <ActiveIcon className="h-4 w-4" />
          <span>{active?.label}</span>
        </span>
        <SelectValue className="sr-only" />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            <span className="flex items-center gap-2">
              <option.icon className="h-4 w-4" />
              {option.label}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export default function MasterLayout() {
  return (
    <div className="grid min-h-screen grid-cols-[240px_1fr] bg-background">
      <aside className="flex flex-col border-r border-border bg-sidebar">
        <BrandMark />
        <nav className="flex-1 space-y-1 px-2" aria-label="Primary">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                    : 'text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground',
                )
              }
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="space-y-1 border-t border-sidebar-border p-3">
          <div className="px-1 pb-1 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            Ecosystem
          </div>
          {COMPANION_ITEMS.map((item) => (
            <a
              key={item.label}
              href={item.path}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </a>
          ))}
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="flex items-center justify-between border-b border-border px-6 py-3">
          <div>
            <h1 className="font-display text-lg font-bold">Foundry</h1>
            <p className="text-xs text-muted-foreground">Server command &amp; config forge</p>
          </div>
          <div className="w-40">
            <ThemeControl />
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
