import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { AppComponent } from './app.component';
import { NxModule } from '@nrwl/angular';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
// import { ParentnavComponent } from './parentnav/parentnav.component';
import { StoreModule } from '@ngrx/store';
import { StoreRouterConnectingModule, DefaultRouterStateSerializer } from '@ngrx/router-store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { AppRoutingModule } from './app-routing.module';
import { reducers, metaReducers } from './+state/app.reducer';
import { EffectsModule } from '@ngrx/effects';
import { persistConfig } from './module-configs/persistConfig';
import {
  TwinePersistModule,
  initialStateLicense,
  licenseReducer,
  initialStateCust,
  customerReducer,
  LicenseEffects,
  CustomerEffects
} from '@hcworkspace/ecui/twine-persist';
import { MatIconModule, MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
// TODO: Add app to paths in tsconfig
import { CommonSvgIconCollection } from '../assets/images/CommonSvgIconCollection';
import { NavigationSvgIconCollection } from '../assets/images/NavigationSvgIconCollection';
import { WizardSvgIconCollection } from '../assets/images/WizardSvgIconCollection';
// TODO: Location and sharing w/ others
import { TwineLocComponent } from './TwineLocComponent';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { MepauthenticateModule, MepAuthApi, WindowToken, windowProvider } from '@hcworkspace/ecui/mepauthenticate';
import { mepFeatureConfig } from './module-configs/mepFeatureConfig';
import {  MepfeatureModule, MepFeatureAuthApi } from '@hcworkspace/ecui/mepfeature';
//import { MepFeatureApiService } from './module-services/MepFeatureApi.service';
import { MepFeatureAuthService } from "./module-services/MepFeatureAuthService";
import { featureReducer, featureInitialState } from '@hcworkspace/ecui/twine-persist';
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
import { mepAuthConfig } from './module-configs/mepAuthConfig';
import { GainsightModule } from '@hcworkspace/ecui/gainsight';
import { gainsightConfig } from './module-configs/gainsight.config';
import { ApplicationSettingsModule } from '@hcworkspace/ecui/application-settings';
import { applicationSettingsConfig } from './module-configs/settings-service-config';
import { AppSettingsStateService as AppSettingsStateServiceInterface } from '@hcworkspace/ecui/application-settings';
import { LicenseModule, LicenseApi } from '@hcworkspace/ecui/meplicense';
import { licenseConfig } from './module-configs/licenseConfig';
import { LicenseApiService } from './module-services/LicenseApi.service';
import { TwineuiUnitsDataAccessModule } from '@hcworkspace/ecui/units/data-access'
import { TwineuiUnitsFeatureModule } from '@hcworkspace/ecui/units/feature';
import { unitConfig } from './module-configs/unit.config';
import { FormulasModule } from '@hcworkspace/ecui/shared/formulas/feature';
import { AccessForbiddenComponent } from './components/access-forbidden/access-forbidden.component';
import { TwineuiProjectsDataAccessModule } from '@hcworkspace/ecui/projects/data-access';
import { projectConfig } from './module-configs/project.config';
import { TwineuiProjectsFeatureModule } from '@hcworkspace/ecui/projects/feature';
import { TwineuiWorkBreakdownStructuresDataAccessModule} from '@hcworkspace/ecui/work-breakdown-structures/data-access';
import { TwineuiWorkBreakdownStructuresFeatureModule } from 'libs/ecui/twineui/work-breakdown-structures/feature/src/lib/twineui-work-breakdown-structures-feature.module';
import { workBreakdownStructuresConfig } from './module-configs/workBreakdownStructuresConfig';
import { costLibraryConfig } from './module-configs/cost-library.config';
import { formulaEngineConfig } from './module-configs/formula-engine.config';
import { TwineuiCostTypesDataAccessModule } from '@hcworkspace/ecui/cost-types/data-access';
import { TwineuiCostTypesFeatureModule } from '@hcworkspace/ecui/cost-types/feature';
import { TwineuiEstimatesFeatureModule } from '@hcworkspace/ecui/estimates/feature';
import { TwineuiEstimatesDataAccessModule } from '@hcworkspace/ecui/estimates/data-access';
import { estimatesConfig } from './module-configs/estimates.config';
import { TwineuiCostLibraryDataAccessModule } from '@hcworkspace/ecui/cost-library/data-access';
import { TwineuiCostLibraryFeatureModule } from '@hcworkspace/ecui/cost-library/feature';
import { TwineuiFormulaEngineDataAccessModule } from '@hcworkspace/ecui/formula-engine/data-access';
import { TwineuiFormulaEngineFeatureModule } from '@hcworkspace/ecui/formula-engine/feature';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { SharedCostLibraryFeatureModule } from '@hcworkspace/ecui/shared/cost-library/feature';
import { SharedCostLibraryDataAccessModule } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { SharedCostTypesFeatureModule } from '@hcworkspace/ecui/shared/cost-types/feature';
import { SharedCostTypesDataAccessModule } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { SharedUnitsDataAccessModule } from '@hcworkspace/ecui/shared/units/data-access';
import { SharedFormulasDataAccessModule } from '@hcworkspace/ecui/shared/formulas/data-access';
import { BnNgIdleService } from 'bn-ng-idle';
import { TwineSharedComponentsModule } from '@hcworkspace/ecui/shared/components'
const browserWindow = window || {};
const env = browserWindow['__environment'] || {};

@NgModule({
  // declarations: [AppComponent, ParentnavComponent, TwineLocComponent],   // removed ParentNavComponent as a) not used and b) failing unit tests
  declarations: [AppComponent, TwineLocComponent, AccessForbiddenComponent],
  providers: [
    { provide: MepFeatureAuthApi, useExisting: MepFeatureAuthService },
    { provide: MepAuthApi, useExisting: MepAuthApiService },
    { provide: LicenseApi, useExisting: LicenseApiService },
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
    translocoLoader,
    BnNgIdleService
  ],
  imports: [
    BrowserModule,
    HttpClientModule,
    NxModule.forRoot(),
    TwineuiProjectsDataAccessModule.forRoot(projectConfig),
    TwineuiWorkBreakdownStructuresDataAccessModule.forRoot(workBreakdownStructuresConfig),
    TwineuiCostLibraryDataAccessModule.forRoot(costLibraryConfig),
    TwineuiCostTypesDataAccessModule.forRoot(costLibraryConfig),
    TwineuiFormulaEngineDataAccessModule.forRoot(formulaEngineConfig),
    MatIconModule,
    UtilsCommonModule,
    TwineuiEstimatesFeatureModule,
    TwineuiEstimatesDataAccessModule.forRoot(estimatesConfig),
    LicenseModule.forRoot(licenseConfig),
    TwineuiUnitsFeatureModule,
    TwineuiUnitsDataAccessModule.forRoot(unitConfig),
    FormulasModule,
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
    StoreModule.forFeature('feature', featureReducer, { initialState: featureInitialState }),
    StoreModule.forFeature('license', licenseReducer, { initialState: initialStateLicense }),
    EffectsModule.forFeature([LicenseEffects]),
    StoreModule.forFeature('customer', customerReducer, { initialState: initialStateCust }),
    EffectsModule.forFeature([CustomerEffects]),
    StoreRouterConnectingModule.forRoot({ serializer: DefaultRouterStateSerializer }),
    // !env.production ? StoreDevtoolsModule.instrument() : [],
    StoreDevtoolsModule.instrument(), // I've turned this on full time because the new way of setting config values isn't getting production set correctly.
    // we'll have to revisit prior to release
    AppRoutingModule,
    UiCommonModule,
    FeatureToggleModule,
    MepauthenticateModule.forRoot(mepAuthConfig),
    MepfeatureModule.forRoot(mepFeatureConfig),
    ApplicationSettingsModule.forRoot(applicationSettingsConfig),
    TwineuiProjectsFeatureModule,
    TwineuiWorkBreakdownStructuresFeatureModule,
    TwineSharedComponentsModule,
    TwineuiCostTypesFeatureModule,
    TwineuiCostLibraryFeatureModule,
    TwineuiFormulaEngineFeatureModule,
    SharedCostLibraryFeatureModule,
    SharedCostLibraryDataAccessModule,
    SharedCostTypesFeatureModule,
    SharedCostTypesDataAccessModule,
    SharedUnitsDataAccessModule,
    SharedFormulasDataAccessModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    WjGridModule,
    WjInputModule,
    GainsightModule.forRoot(gainsightConfig)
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
