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
import {
  TwinePersistModule,
  initialStateLicense,
  licenseReducer,
  initialStateCust,
  customerReducer,
  LicenseEffects,
  CustomerEffects
} from '@hcworkspace/twine-persist';
import { TwineLibrariesModule } from '@hcworkspace/twine-libraries';
import { TwineEstimateModule } from '@hcworkspace/twine-estimate';
import { MatIconModule, MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
// TODO: Add app to paths in tsconfig
import { CommonSvgIconCollection } from '../assets/images/CommonSvgIconCollection';
import { NavigationSvgIconCollection } from '../assets/images/NavigationSvgIconCollection';
import { WizardSvgIconCollection } from '../assets/images/WizardSvgIconCollection';
import { TwineCommonModule } from '@hcworkspace/twine-libraries';
// TODO: Location and sharing w/ others
import { TwineLocComponent } from './TwineLocComponent';
import { LoggerModule } from '@hcworkspace/logger';
import { loggerConfig } from './module-configs/loggerConfig';
import { UiCommonModule } from '@hcworkspace/ui-common';
// TEMP fix for blocking issue of NullInjectorError for McaaAuthService
// HCUI TODO: Put in the right fix
import { AuthConfig } from 'libs/authenticate/src/lib/config/auth.config';
import { MepauthenticateModule, MepAuthApi, WindowToken, windowProvider } from '@hcworkspace/mepauthenticate';

import { mepFeatureConfig } from './module-configs/mepFeatureConfig';
import { MepFeatureApi, MepfeatureModule, MepFeatureAuthApi } from '@hcworkspace/mepfeature';
import { MepFeatureApiService } from './module-services/MepFeatureApi.service';
import { MepFeatureAuthService } from "./module-services/MepFeatureAuthService";
import { featureReducer, featureInitialState } from '@hcworkspace/twine-persist';
import { FeatureToggleModule } from 'ngx-feature-toggle';

//Translation
import { translocoLoader, defaultsTranslocoConfig } from './transloco.loader';
import {
  TranslocoModule,
  TRANSLOCO_CONFIG,
  TranslocoConfig,
  TranslocoService,
  getBrowserCultureLang
} from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TwineHttpInterceptService } from './services/TwineHttpIntercept.Service';

import { WjGridModule } from '@grapecity/wijmo.angular2.grid';
import { WjInputModule } from '@grapecity/wijmo.angular2.input';

import * as wijmo from '@grapecity/wijmo';
import { environment } from '../environments/environment';
import { MepAuthApiService } from './module-services/MepAuthApi.service';
import { authConfig } from './module-configs/authConfig';
import { mepAuthConfig } from './module-configs/mepAuthConfig';
import { GainsightModule, GainsightConfig } from '@hcworkspace/gainsight';
import { ApplicationSettingsModule } from '@hcworkspace/application-settings';
import { applicationSettingsConfig } from './module-configs/settings-service-config';
import { AppSettingsStateService as AppSettingsStateServiceInterface } from '@hcworkspace/application-settings';
import { WorkBreakdownStructuresModule } from '@hcworkspace/work-breakdown-structures';
import { TeklalicenseModule, TeklaLicenseApi } from '@hcworkspace/teklalicense';
import { teklaLicenseConfig } from './module-configs/teklaLicenseConfig';
import { TeklaLicenseApiService } from './module-services/TeklaLicenseApi.service';
import { UnitsModule } from '@hcworkspace/units';
import { AccessForbiddenComponent } from './components/access-forbidden/access-forbidden.component';

const browserWindow = window || {};
const env = browserWindow['__environment'] || {};

@NgModule({
  // declarations: [AppComponent, ParentnavComponent, TwineLocComponent],   // removed ParentNavComponent as a) not used and b) failing unit tests
  declarations: [AppComponent, TwineLocComponent, AccessForbiddenComponent],
  providers: [
    { provide: MepFeatureApi, useExisting: MepFeatureApiService },
    { provide: MepFeatureAuthApi, useExisting: MepFeatureAuthService },
    { provide: MepAuthApi, useExisting: MepAuthApiService },
    { provide: TeklaLicenseApi, useExisting: TeklaLicenseApiService },
    // For now, Twine doesn't need AppSettingsStateService calls.
    // Since it is abstract class, I'm providing it as service here and returning empty value.
    { provide: AppSettingsStateServiceInterface, useExisting: '' },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: TwineHttpInterceptService,
      multi: true
    },
    { provide: WindowToken, useFactory: windowProvider },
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
    AuthenticateModule.forRoot(authConfig),
    MatIconModule,
    PersistModule.forRoot(persistConfig),
    LoggerModule.forRoot(loggerConfig),
    TwineLibrariesModule,
    TwineEstimateModule,
    WorkBreakdownStructuresModule,
    TeklalicenseModule.forRoot(teklaLicenseConfig),
    UnitsModule,
    TwinePersistModule.forRoot(persistConfig),
    StoreModule.forRoot(
      reducers,
      {
        metaReducers,
        runtimeChecks: {
          strictStateImmutability: false,
          strictActionImmutability: false,
          strictStateSerializability: false,
          strictActionSerializability: false
        }
      }
    ),
    EffectsModule.forRoot([OrchestrationEffects]),
    StoreModule.forFeature('feature', featureReducer, { initialState: featureInitialState }),
    StoreModule.forFeature('license', licenseReducer, { initialState: initialStateLicense }),
    EffectsModule.forFeature([LicenseEffects]),
    StoreModule.forFeature('customer', customerReducer, { initialState: initialStateCust }),
    EffectsModule.forFeature([CustomerEffects]),
    StoreRouterConnectingModule.forRoot(),
    // !env.production ? StoreDevtoolsModule.instrument() : [],
    StoreDevtoolsModule.instrument(), // I've turned this on full time because the new way of setting config values isn't getting production set correctly.
    // we'll have to revisit prior to release
    AppRoutingModule,
    TwineCommonModule,
    UiCommonModule,
    FeatureToggleModule,
    MepauthenticateModule.forRoot(mepAuthConfig),
    MepfeatureModule.forRoot(mepFeatureConfig),
    ApplicationSettingsModule.forRoot(applicationSettingsConfig),
    TranslocoModule,
    TranslocoLocaleModule.init(),
    WjGridModule,
    WjInputModule,
    GainsightModule.forRoot({} as GainsightConfig)
  ],
  bootstrap: [AppComponent]
})
export class AppModule {
  constructor(sanitizer: DomSanitizer, iconRegistry: MatIconRegistry, service: TranslocoService) {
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

    if (environment.useWijmo && environment.wijmoLIC && environment.wijmoLIC.trim() !== '') {
      wijmo.setLicenseKey(environment.wijmoLIC);
    }
  }
}
