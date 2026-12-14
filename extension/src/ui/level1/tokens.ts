import { cssVars, SCALE_TOKENS, THEME_TOKENS } from '../design-tokens';

export const LEVEL1_TOKENS_CSS = /* css */ `
  html.sigaa-level1-active,
  html.sigaa-level3-active {
    ${cssVars(SCALE_TOKENS, 'sg-')}
    ${cssVars(THEME_TOKENS.dark, 'sg-')}
    color-scheme: dark;
  }

  html.sigaa-level1-active[data-sigaa-theme="light"],
  html.sigaa-level3-active[data-sigaa-theme="light"] {
    ${cssVars(THEME_TOKENS.light, 'sg-')}
    color-scheme: light;
  }
`;
