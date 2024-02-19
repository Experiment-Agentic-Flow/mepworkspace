import { TRANSLOCO_LOADER, getBrowserCultureLang, translocoConfig } from '@ngneat/transloco';
import { environment } from '../../environments/environment';
import { TranslocoHttpLoader } from '../transloco.loader'

export const translocoLoader = { provide: TRANSLOCO_LOADER, useClass: TranslocoHttpLoader };

let browserLang = getBrowserCultureLang();

switch (browserLang) {
  case 'nl-NL':
  case 'nl-BE':
    browserLang = 'nl';
    break;
}
const availableLangs = ['en-US','en-GB', 'nl'];

export function getTranslocoConfig()
{
  return translocoConfig({
    availableLangs: availableLangs,
    defaultLang: availableLangs.some(l => l === browserLang) ? browserLang : 'en-US',
    fallbackLang: 'en-US',
    missingHandler: {
        useFallbackTranslation: true,
        logMissingKey: true
    },
    reRenderOnLangChange: true,
    prodMode: environment.production
  });
}
