import { TRANSLOCO_LOADER, getBrowserCultureLang } from '@ngneat/transloco';
import { environment } from '../../environments/environment';
import { TranslocoHttpLoader } from '../transloco.loader'

export const translocoLoader = { provide: TRANSLOCO_LOADER, useClass: TranslocoHttpLoader };

const availableLangs = ['en-US'];

export const defaultsTranslocoConfig = {
    availableLangs: availableLangs,
    defaultLang: 'en-US',
    fallbackLang: 'en-US',
    missingHandler: {
        useFallbackTranslation: true,
        logMissingKey: true
    },
    prodMode: environment.production,
    scopeStrategy: 'shared'
};