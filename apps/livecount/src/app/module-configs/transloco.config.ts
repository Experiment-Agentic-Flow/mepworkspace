import { TRANSLOCO_LOADER, getBrowserCultureLang, translocoConfig } from '@jsverse/transloco';
import { environment } from '../../environments/environment';
import { TranslocoHttpLoader } from '../transloco.loader';

export const translocoLoader = { provide: TRANSLOCO_LOADER, useClass: TranslocoHttpLoader };

let browserLang = getBrowserCultureLang();

switch (browserLang) {
  case 'nl-NL':
  case 'nl-BE':
    browserLang = 'nl';
    break;
  case 'fr-CH':
  case 'fr-FR':
    browserLang = 'fr';
    break;
}
const availableLangs = ['en-US', 'en-GB', 'nl', 'fr'];

export function getTranslocoConfig() {
  return translocoConfig({
    availableLangs: availableLangs,
    defaultLang: availableLangs.some((l) => l === browserLang) ? browserLang : 'en-US',
    fallbackLang: 'en-US',
    missingHandler: {
      useFallbackTranslation: true,
      logMissingKey: true,
    },
    reRenderOnLangChange: true,
    prodMode: environment.production,
  });
}
