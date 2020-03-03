import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { DxPopoverModule } from 'devextreme-angular';
import { AppComponent } from './app.component';
import { NxModule } from '@nrwl/nx';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { AuthenticateModule } from '@hcworkspace/authenticate';
// import { ParentnavComponent } from './parentnav/parentnav.component';
import { StoreModule } from '@ngrx/store';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { AppRoutingModule } from './app-routing.module';
import { PersistModule } from '@hcworkspace/persist';
import { reducers, metaReducers } from './+state/app.reducer';
import { EffectsModule } from '@ngrx/effects';
import { persistConfig } from './module-configs/persistConfig';
import { OrchestrationEffects } from './+state/orchestration.effects';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { TwinePersistModule } from '@hcworkspace/twine-persist';
import { TwineLibrariesModule } from '@hcworkspace/twine-libraries';
import { TwineEstimateModule } from '@hcworkspace/twine-estimate';
import { MatIconModule, MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from "@angular/platform-browser";
// TODO: Add app to paths in tsconfig
import { CommonSvgIconCollection } from "../assets/images/CommonSvgIconCollection";
import { NavigationSvgIconCollection } from "../assets/images/NavigationSvgIconCollection";
import { WizardSvgIconCollection } from "../assets/images/WizardSvgIconCollection";
import { TwineCommonModule } from "@hcworkspace/twine-libraries";
// TODO: Location and sharing w/ others
import { TwineLocComponent } from './TwineLocComponent';
import { LoggerModule } from '@hcworkspace/logger';
import { loggerConfig } from './module-configs/loggerConfig';
import { UiCommonModule } from '@hcworkspace/ui-common'
// TEMP fix for blocking issue of NullInjectorError for McaaAuthService
// HCUI TODO: Put in the right fix
import { AuthConfig } from "libs/authenticate/src/lib/config/auth.config";
import { MepauthenticateModule, MepAuthConfig } from '@hcworkspace/mepauthenticate';

import { mepFeatureConfig } from './module-configs/mepFeatureConfig';
import { MepFeatureApi, MepfeatureModule } from '@hcworkspace/mepfeature';
import { MepFeatureApiService } from './module-services/MepFeatureApi.service';
import { featureReducer, featureInitialState } from 'libs/twine-persist/src/lib/+state/feature/feature.reducer';
import { FeatureToggleModule } from 'ngx-feature-toggle';

//Translation
import { translocoLoader, defaultsTranslocoConfig } from './transloco.loader';
import { TranslocoModule, TRANSLOCO_CONFIG, TranslocoConfig, TranslocoService, getBrowserCultureLang } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TwineHttpInterceptService } from './services/TwineHttpIntercept.Service';

import { WjGridModule } from '@grapecity/wijmo.angular2.grid';
import { WjInputModule } from "wijmo/wijmo.angular2.input";

import * as wijmo from '@grapecity/wijmo';
import { environment } from '../environments/environment'

const browserWindow = window || {};
const env = browserWindow['__environment'] || {}

@NgModule({
  // declarations: [AppComponent, ParentnavComponent, TwineLocComponent],   // removed ParentNavComponent as a) not used and b) failing unit tests
  declarations: [AppComponent, TwineLocComponent],
  providers: [
    { provide: MepFeatureApi, useExisting: MepFeatureApiService },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: TwineHttpInterceptService,
      multi: true
    },
    {
      provide: TRANSLOCO_CONFIG,
      useValue: defaultsTranslocoConfig as TranslocoConfig
    },
    translocoLoader
  ],
  imports: [
    UtilsCommonModule,
    BrowserModule,
    HttpClientModule,
    DxPopoverModule,
    NxModule.forRoot(),
    AuthenticateModule.forRoot(<AuthConfig>{}),
    MatIconModule,
    PersistModule.forRoot(persistConfig),
    LoggerModule.forRoot(loggerConfig),
    TwineLibrariesModule,
    TwineEstimateModule,
    TwinePersistModule.forRoot(persistConfig),
    StoreModule.forRoot(reducers, { metaReducers }),
    EffectsModule.forRoot([OrchestrationEffects]),
    StoreModule.forFeature('feature', featureReducer, { initialState: featureInitialState }),
    StoreRouterConnectingModule.forRoot(),
    // !env.production ? StoreDevtoolsModule.instrument() : [],
    StoreDevtoolsModule.instrument(), // I've turned this on full time because the new way of setting config values isn't getting production set correctly.
    // we'll have to revisit prior to release
    AppRoutingModule,
    TwineCommonModule,
    UiCommonModule,
    FeatureToggleModule,
    MepauthenticateModule.forRoot(<MepAuthConfig>{}),
    MepfeatureModule.forRoot(mepFeatureConfig),
    TranslocoModule,
    TranslocoLocaleModule.init(),
    WjGridModule,
    WjInputModule
  ],
  bootstrap: [AppComponent]
})
export class AppModule {
  constructor(
    sanitizer: DomSanitizer,
    iconRegistry: MatIconRegistry,
    service: TranslocoService) {

    CommonSvgIconCollection.register(iconRegistry, sanitizer);
    NavigationSvgIconCollection.register(iconRegistry, sanitizer);
    WizardSvgIconCollection.register(iconRegistry, sanitizer);
    let cultureLanguage = getBrowserCultureLang();
    switch (cultureLanguage) {
      case 'en-US':
      case 'en':
        cultureLanguage = 'en-US';
        break;
      case 'nl':
        cultureLanguage = 'nl-SX';
        break;
      default:
        cultureLanguage = 'en-US';
        break;
    }
    service.setActiveLang(cultureLanguage);

    if (environment.useWijmo) {
      wijmo.setLicenseKey("Trimble,trimbleplatform,189333918686117#B0rvtWSKNzYVhnbRJkc6JUVF3SQZdjZ5VXcwlTYrIWaTtyS8N4cCJkYwU6dIZzVrYjQrhWVadUR6ZkNzZkNBRzQ5YzdBFDWsVDdV54UMZkb6gXbwhTOsdVb9kXbUhzT4dGT6sGe8pHSQd5dz3kbJNUSJlzYulFbycUW5w6azp4cwgHMmBzYulVOvJkRiRndPVHWM5ENSVDTKdlQRRXRVtCeZ3Ge7Q7ZxIHR8EVYRhnY7g6d5VUZzBHO8QlT93SZEBXNqFWMQRFcpFWWU36LydUWzw6RmNGZxdHVFF4RykTWQdjTQh4c9oldPBlYxo4arJiOiMlIsIiM9UTNGVjI0ICSiwCOycDO9kTMyMTM0IicfJye&Qf35VfiMzQwIkI0IyQiwiIlJ7bDBybtpWaXJiOi8kI1tlOiQmcQJCLiMzM7UTOwAiMwMDMwIDMyIiOiQncDJCLi4mcvZGdhxGclxmYtlmc4JiOiMXbEJCLiUGbi5WayRlI0ISYONkIsIyNxEjN8YDOxkzMzMTO8EjI0ICZJJCL3JSM6BjMwIjI0IiclZnIsU6csFmZ0IiczRmI1pjIs9WQisnOiQkIsISP3E5RDJnb4N4VE54VqNURvgGM9cDZGpWZnh5VSxUQMlDcBhEVOJFe9gEbM94cGpXYJVXcvplb7R6YSVmd5gHUhJEcrlWRpJjR6knROBDUGhFejtyd7UlTrkEZxFTOFVGead6LJRzertT");
    }
  }
}
