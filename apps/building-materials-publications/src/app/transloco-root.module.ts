import { HttpClient } from '@angular/common/http';
import { Translation, TranslocoLoader, translocoConfig, getBrowserCultureLang } from '@jsverse/transloco';
import { Injectable } from '@angular/core';

import { environment } from '../environments/environment';
import { catchError, EMPTY, Observable, of } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class TranslocoHttpLoader implements TranslocoLoader {
  constructor(private readonly http: HttpClient) {}

  getTranslation(lang: string): Observable<Translation> {
    return this.http.get<Translation>(`/assets/i18n/${lang}.json`).pipe(
      catchError(() => {
        console.error(`Failed to load translation for language ${lang}`);
        return of(EMPTY);
      })
    );
  }
}

let browserLang = getBrowserCultureLang();

switch (browserLang) {
  case 'fr-CA':
  case 'fr-FR':
    browserLang = 'fr';
    break;
}

const availableLanguages = ['en-US', 'en-GB', 'fr'];

export function getTranslocoConfig() {
  return translocoConfig({
    availableLangs: availableLanguages,
    defaultLang: availableLanguages.some((language) => language === browserLang) ? browserLang : 'en-US',
    fallbackLang: availableLanguages.some((language) => language === browserLang) ? browserLang : 'en-US',
    // Remove this option if your application doesn't support changing language in runtime.
    reRenderOnLangChange: true,
    missingHandler: {
      useFallbackTranslation: true,
      logMissingKey: true,
    },
    prodMode: environment.production,
  });
}
