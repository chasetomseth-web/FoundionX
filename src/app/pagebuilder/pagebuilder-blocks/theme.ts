/**
 * Pagebuilder theme token system — v1 token namespace.
 *
 * These CSS variable names are the single source of truth. Seed data,
 * the theme picker UI, and the render helper all reference this list.
 * Do not add new token keys without updating the seed data and picker
 * at the same time.
 */

export const THEME_TOKENS = [
  '--pb-color-primary',
  '--pb-color-bg',
  '--pb-color-text',
  '--pb-font-heading',
  '--pb-font-body',
  '--pb-radius',
  '--pb-space-unit',
] as const;

export type ThemeToken = typeof THEME_TOKENS[number];

export interface Theme {
  id: string;
  name: string;
  tokens: Record<ThemeToken, string>;
  isActive: boolean;
}

export interface PageTheme {
  id: string;
  themeId: string | null;
  theme: Theme | null;
}

/**
 * Build a scoped CSS string for a theme's tokens.
 *
 * The selector `.pagebuilder-root` scopes variables to the page container
 * so they don't leak into the rest of the app shell.
 */
export function buildThemeCss(tokens: Record<string, string> | null | undefined): string {
  if (!tokens || Object.keys(tokens).length === 0) return '';
  const lines = THEME_TOKENS.map((key) => {
    const value = tokens[key] ?? '';
    return `  ${key}: ${value};`;
  });
  return `.pagebuilder-root {\n${lines.join('\n')}\n}`;
}
