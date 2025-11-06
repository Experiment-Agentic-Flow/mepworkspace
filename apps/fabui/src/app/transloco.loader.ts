import { HttpClient } from '@angular/common/http';
import { Translation, TRANSLOCO_LOADER, TranslocoLoader, getBrowserCultureLang, translocoConfig } from '@jsverse/transloco';
import { Injectable } from '@angular/core';
import { environment } from '../environments/environment';
import { EMPTY, Observable, of } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class TranslocoHttpLoader implements TranslocoLoader {
  constructor(private readonly http: HttpClient) { }

  getTranslation(lang: string) : Observable<Translation> {
    try {
      return this.http.get<Translation>(`/assets/i18n/${lang}.json`);
    } catch (error) {
      return of(EMPTY);
    }
  }
}

export const translocoLoader = { provide: TRANSLOCO_LOADER, useClass: TranslocoHttpLoader };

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
  case 'en-IE':
  case 'en-GB-oxendict':
    browserLang = 'en-GB';
    break;
}

const availableLangs = ['en-US', 'en-GB', 'de', 'fr'];

export function getTranslocoConfig() {
  return translocoConfig({
    availableLangs: availableLangs,
    defaultLang: availableLangs.some(l => l === browserLang) ? browserLang : 'en-US',
    fallbackLang: 'en-US',
    missingHandler: {
      useFallbackTranslation: true,
      logMissingKey: true
    },
    reRenderOnLangChange: true,
    prodMode: environment.production,
  });
}
