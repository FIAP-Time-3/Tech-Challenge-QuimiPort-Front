export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'quimiport-theme';

/** Tema salvo pelo usuário ou, se não houver, o preferido pelo sistema. */
export function getPreferredTheme(): Theme {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // localStorage indisponível (modo privado, por exemplo): usa o sistema.
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

export function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark');
}

export function applyStoredTheme() {
  applyTheme(getPreferredTheme());
}

export function saveTheme(theme: Theme) {
  applyTheme(theme);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // A troca vale para a sessão mesmo sem conseguir persistir.
  }
}

/** Mesma lógica de `getPreferredTheme`, em JS puro para rodar no `<head>`. */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t!=="light"&&t!=="dark")t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.classList.toggle("dark",t==="dark")}catch(e){}})()`;
