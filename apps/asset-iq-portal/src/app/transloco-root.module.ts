import { HttpClient } from '@angular/common/http';
import { Translation, TranslocoLoader, getBrowserCultureLang, translocoConfig } from '@jsverse/transloco';
import { Injectable } from '@angular/core';
import { Observable, catchError, of } from 'rxjs';
import { environment } from '../environments/environment';

const availableLanguages = ['en-US', 'en-GB', 'de', 'fr'];
const fallbackLanguage = 'en-US';

@Injectable({ providedIn: 'root' })
export class TranslocoHttpLoader implements TranslocoLoader {
  constructor(private readonly http: HttpClient) {}

  getTranslation(lang: string): Observable<Translation> {
    const resolvedLang = lang === 'en-GB' ? fallbackLanguage : lang;
    return this.http.get<Translation>(`/assets/i18n/${resolvedLang}.json`).pipe(catchError(() => of({})));
  }
}

export function normalizeBrowserLang(lang: string): string {
  switch (lang) {
    case 'de-CH':
    case 'de-DE':
      return 'de';
    case 'fr-CH':
    case 'fr-FR':
      return 'fr';
    default:
      return lang;
  }
}

export function getTranslocoConfig(browserCultureLang = getBrowserCultureLang()) {
  const browserLang = normalizeBrowserLang(browserCultureLang);
  const resolvedLang = availableLanguages.includes(browserLang) ? browserLang : fallbackLanguage;

  return translocoConfig({
    availableLangs: availableLanguages,
    defaultLang: resolvedLang,
    fallbackLang: fallbackLanguage,
    reRenderOnLangChange: true,
    missingHandler: {
      useFallbackTranslation: true,
      logMissingKey: true,
    },
    prodMode: environment.production,
  });
}
