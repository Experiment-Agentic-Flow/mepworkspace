import { HttpClient } from '@angular/common/http';
import { Translation, TRANSLOCO_LOADER, TranslocoLoader, getBrowserCultureLang } from '@ngneat/transloco';
import { Injectable } from '@angular/core';
import { environment } from '../environments/environment';

@Injectable({ providedIn: 'root' })
export class HttpLoader implements TranslocoLoader {
  constructor(private http: HttpClient) {}

  getTranslation(langPath: string) {
    try {
      return this.http.get<Translation>(`/assets/i18n/${langPath}.json`);
    } catch (error) {
      return;
    }
  }
}

export const translocoLoader = { provide: TRANSLOCO_LOADER, useClass: HttpLoader };

let browserLang = getBrowserCultureLang();

switch (browserLang) {
  case 'de-CH':
  case 'de-DE':
    browserLang = 'de';
    break;
  case 'fr-CH':
  case 'fr-FR':
    browserLang = 'fr';
    break;
  case 'en-GB':
    browserLang = 'en-GB';
    break;
  default:
    browserLang = 'en-US';
}

const availableLangs = ['en-US', 'en-GB', 'de', 'fr'];

export const defaultsTranslocoConfig = {
  availableLangs: availableLangs,
  defaultLang: availableLangs.some(l => l === browserLang) ? browserLang : 'en-US',
  fallbackLang: 'en-US',
  missingHandler: {
    useFallbackTranslation: true,
    logMissingKey: true
  },
  prodMode: environment.production,
  scopeStrategy: 'shared'
};
