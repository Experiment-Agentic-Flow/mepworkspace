import { HttpClient } from '@angular/common/http';
import {
  Translation,
  TranslocoLoader,
  translocoConfig,
} from '@jsverse/transloco';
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

export function getTranslocoConfig()
{
  return translocoConfig({
    availableLangs: ['en', 'nl', 'fr', 'ro', 'de'],
    defaultLang: 'en',
    fallbackLang: 'en',
    // Remove this option if your application doesn't support changing language in runtime.
    reRenderOnLangChange: true,
    missingHandler: {
      useFallbackTranslation: true,
      logMissingKey: true,
    },
    prodMode: environment.production,
  });
}