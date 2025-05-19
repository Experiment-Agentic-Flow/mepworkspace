import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { AppComponent } from './app.component';
import { appRoutes } from './app.routes';
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { SharedMepAuthenticateDataAccessModule } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { mepAuthenticateDataAccessConfig } from './mep-authenticate-data-access.config';
import { SharedApplicationNavigationFeatureModule } from '@hcworkspace/shared/application/navigation/feature';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { reducers, metaReducers } from './+state/app.reducer';
import { ENVIRONMENT_TYPE, ENVIRONMENT_REGION } from '@hcworkspace/shared/platform/tokens';
import { environment } from '../environments/environment';
import { TranslocoModule, TRANSLOCO_LOADER, translocoConfig, getBrowserCultureLang, TranslocoLoader, TRANSLOCO_TRANSPILER, DefaultTranspiler } from '@ngneat/transloco';
import { Injectable } from '@angular/core';
import { EMPTY, of } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class TranslocoHttpLoader implements TranslocoLoader {
  constructor(private readonly http: HttpClient) {}
  getTranslation(lang: string) {
    try {
      return this.http.get(`/assets/i18n/${lang}.json`);
    } catch (error) {
      return of(EMPTY);
    }
  }
}

const availableLangs = ['en-US', 'en-GB', 'de', 'fr'];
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

@NgModule({
  imports: [
    BrowserModule,
    HttpClientModule,
    RouterModule.forRoot(appRoutes),
    SharedMepAuthenticateDataAccessModule.forRoot(mepAuthenticateDataAccessConfig),
    SharedApplicationNavigationFeatureModule,
    StoreModule.forRoot(reducers, { metaReducers }),
    EffectsModule.forRoot([]),
    StoreRouterConnectingModule.forRoot(),
    StoreDevtoolsModule.instrument({ maxAge: 25, logOnly: false }),
    TranslocoModule,
  ],
  providers: [
    {
      provide: ENVIRONMENT_TYPE,
      useFactory: () => environment.production ? 'prod' : 'stg', // or 'dev' if you want dev for local
    },
    {
      provide: ENVIRONMENT_REGION,
      useValue: 'NA', // Set to 'EU' if needed for your deployment
    },
    {
      provide: TRANSLOCO_LOADER,
      useClass: TranslocoHttpLoader,
    },
    {
      provide: 'TRANSLOCO_CONFIG',
      useValue: translocoConfig({
        availableLangs: availableLangs,
        defaultLang: availableLangs.some(l => l === browserLang) ? browserLang : 'en-US',
        fallbackLang: 'en-US',
        missingHandler: {
          useFallbackTranslation: true,
          logMissingKey: true,
        },
        reRenderOnLangChange: true,
        prodMode: environment.production,
      }),
    },
    {
      provide: TRANSLOCO_TRANSPILER,
      useClass: DefaultTranspiler,
    },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
