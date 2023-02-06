import { HttpClient } from '@angular/common/http';
import {
  TRANSLOCO_LOADER,
  Translation,
  TranslocoLoader,
  TRANSLOCO_CONFIG,
  translocoConfig,
  TranslocoModule,
  getBrowserCultureLang,
} from '@ngneat/transloco';
import { Injectable, NgModule } from '@angular/core';

import { environment } from '../environments/environment';

@Injectable({ providedIn: 'root' })
export class TranslocoHttpLoader implements TranslocoLoader {
  constructor(private readonly http: HttpClient) { }

  getTranslation(lang: string) {
    try {
      return this.http.get<Translation>(`/assets/i18n/${lang}.json`);
    } catch (error) {
      return;
    }
  }
}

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
}

const avaialbleLanguages = ['en-US', 'en-GB', 'de', 'fr'];

@NgModule({
  exports: [TranslocoModule],
  providers: [
    {
      provide: TRANSLOCO_CONFIG,
      useValue: translocoConfig({
        availableLangs: avaialbleLanguages,
        defaultLang: avaialbleLanguages.some((language) => language === browserLang) ? browserLang : 'en-US',
        fallbackLang: avaialbleLanguages.some((language) => language === browserLang) ? browserLang : 'en-US',
        // Remove this option if your application doesn't support changing language in runtime.
        reRenderOnLangChange: true,
        missingHandler: {
          useFallbackTranslation: true,
          logMissingKey: true,
        },
        prodMode: environment.production,
      }),
    },
    { provide: TRANSLOCO_LOADER, useClass: TranslocoHttpLoader },
  ],
})
export class TranslocoRootModule { }
