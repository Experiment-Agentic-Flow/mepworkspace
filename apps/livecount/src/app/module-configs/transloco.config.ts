import { TRANSLOCO_LOADER, getBrowserCultureLang, translocoConfig } from '@ngneat/transloco';
import { environment } from '../../environments/environment';
import { TranslocoHttpLoader } from '../transloco.loader'

export const translocoLoader = { provide: TRANSLOCO_LOADER, useClass: TranslocoHttpLoader };

const browserLang = getBrowserCultureLang();
const availableLangs = ['en-US','en-GB'];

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
    prodMode: environment.production
  });
}