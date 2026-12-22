'use client';

import { Moon, Sun } from 'lucide-react';
import { useSyncExternalStore } from 'react';
import { Switch } from '@/shared/components/ui/switch';
import { saveTheme } from '@/shared/lib/theme';

// A fonte da verdade é a classe `dark` no <html>, posta pelo script inicial.
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  });
  return () => observer.disconnect();
}

const getSnapshot = () => document.documentElement.classList.contains('dark');
const getServerSnapshot = () => false;

function ThemeToggle() {
  const isDark = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  return (
    <div className="flex items-center gap-2 text-muted-foreground">
      <Sun aria-hidden="true" className="size-4" />
      <Switch
        checked={isDark}
        onCheckedChange={(checked) => saveTheme(checked ? 'dark' : 'light')}
        aria-label="Ativar tema escuro"
        className="data-unchecked:bg-muted-foreground/40"
      />
      <Moon aria-hidden="true" className="size-4" />
    </div>
  );
}

export default ThemeToggle;
