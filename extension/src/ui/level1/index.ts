import { LEVEL1_BASE_CSS } from './base';
import { LEVEL1_CHROME_CSS } from './chrome';
import { LEVEL1_FEEDBACK_CSS } from './feedback';
import { LEVEL1_FORMS_CSS } from './forms';
import { LEVEL1_NAVIGATION_CSS } from './navigation';
import { LEVEL1_OVERLAYS_CSS } from './overlays';
import { LEVEL1_REPORTS_CSS } from './reports';
import { LEVEL1_TABLES_CSS } from './tables';
import { LEVEL1_TOKENS_CSS } from './tokens';

export {
  LEVEL1_BASE_CSS,
  LEVEL1_CHROME_CSS,
  LEVEL1_FEEDBACK_CSS,
  LEVEL1_FORMS_CSS,
  LEVEL1_NAVIGATION_CSS,
  LEVEL1_OVERLAYS_CSS,
  LEVEL1_REPORTS_CSS,
  LEVEL1_TABLES_CSS,
  LEVEL1_TOKENS_CSS,
};

export const LEVEL1_SCREEN_SECTIONS = [
  LEVEL1_BASE_CSS,
  LEVEL1_CHROME_CSS,
  LEVEL1_NAVIGATION_CSS,
  LEVEL1_FORMS_CSS,
  LEVEL1_TABLES_CSS,
  LEVEL1_FEEDBACK_CSS,
  LEVEL1_OVERLAYS_CSS,
  LEVEL1_REPORTS_CSS,
] as const;

export const LEVEL1_CSS = `${LEVEL1_TOKENS_CSS}
@media screen {
${LEVEL1_SCREEN_SECTIONS.join('\n')}
}
@media print {
  #sigaa-control-pill {
    display: none !important;
  }
}
`;
