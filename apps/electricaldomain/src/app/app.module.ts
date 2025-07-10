import { CUSTOM_ELEMENTS_SCHEMA, LOCALE_ID, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppComponent } from './app.component';
import { RouterModule } from '@angular/router';
import { appRoutes } from './app.routes';
import { supplyConfig } from './module-configs/supply-data-access.config';
import { projectConfig } from './module-configs/controlpanel-data-access.config';
import { cableConfig } from './module-configs/cable-data-access.config';
import { loadConfig } from './module-configs/load-data-access.config';
import { singlelinediagramConfig } from './module-configs/singlelinediagram-data-access.config';
import { dbConfig } from './module-configs/db-data-access.config';
import { protectivedeviceConfig } from './module-configs/protectivedevice-data-access.config';
import {
  ElectricaldomainSupplyDataAccessModule,
  ElectricalDomainAuthInterceptor,
} from '@hcworkspace/electricaldomain/supply/data-access';
import { ElectricaldomainControlpanelDataAccessModule } from '@hcworkspace/electricaldomain/controlpanel/data-access';
import { StoreModule } from '@ngrx/store';
import { metaReducers, reducers } from './+state/app.reducer';
import * as fromOrchestration from './+state/orchestration.reducer';
import { OrchestrationEffects } from './+state/orchestration.effects';
import { EffectsModule } from '@ngrx/effects';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import * as env from '../environments/environment';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { ElectricaldomainCableDataAccessModule } from '@hcworkspace/electricaldomain/cable/data-access';
import { ElectricaldomainLoadDataAccessModule } from '@hcworkspace/electricaldomain/load/data-access';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import {
  MepAuthenticateEffects,
  SharedMepAuthenticateDataAccessModule,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ElectricaldomainSinglelinediagramDataAccessModule } from '../../../../libs/electricaldomain/singlelinediagram/data-access/src/lib/electricaldomain-singlelinediagram-data-access.module';
import { mepAuthenticateDataAccessConfig } from './module-configs/mep-authenticate-data-access.config';
import { LoginOrchestrationEffects } from './+state/login-orchestration/login-orchestration.effects';
import { TranslocoRootModule } from './transloco-root.module';
import { ElectricaldomainDistributionBoardDataAccessModule } from '@hcworkspace/electricaldomain/distributionboard/data-access';
import { ElectricaldomainProtectivedeviceDataAccessModule } from '@hcworkspace/electricaldomain/protectivedevice/data-access';
import { WebViewService } from '../../../../libs/electricaldomain/common/data-access/src/lib/web-view-service';
import { ENVIRONMENT_REGION, ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { AppEndpointModule } from './app-endpoint.module';
import { SharedPlatformGainsightUtilModule } from '@hcworkspace/shared/platform/gainsight/util';
import { getBrowserCultureLang, TranslocoService } from '@ngneat/transloco';

import { registerLocaleData } from '@angular/common';
import localeEn from '@angular/common/locales/en';
import localeDe from '@angular/common/locales/de';
import localeNl from '@angular/common/locales/nl';

// Registering locale data for different languages
// This is necessary for Angular's i18n support
registerLocaleData(localeEn, 'en-US');
registerLocaleData(localeDe, 'de');
registerLocaleData(localeNl, 'nl');


@NgModule({
  declarations: [AppComponent],
  imports: [
    AppEndpointModule,
    BrowserModule,
    BrowserAnimationsModule,
    RouterModule.forRoot(appRoutes, { initialNavigation: 'enabledBlocking', bindToComponentInputs: true }),
    ElectricaldomainSupplyDataAccessModule.forRoot(supplyConfig),
    ElectricaldomainControlpanelDataAccessModule.forRoot(projectConfig),
    ElectricaldomainCableDataAccessModule.forRoot(cableConfig),
    ElectricaldomainLoadDataAccessModule.forRoot(loadConfig),
    ElectricaldomainSinglelinediagramDataAccessModule.forRoot(singlelinediagramConfig),
    ElectricaldomainDistributionBoardDataAccessModule.forRoot(dbConfig),
    ElectricaldomainProtectivedeviceDataAccessModule.forRoot(protectivedeviceConfig),
    StoreModule.forRoot(reducers, {
      metaReducers,
      runtimeChecks: {
        strictStateImmutability: false,
        strictActionImmutability: false,
        strictStateSerializability: false,
        strictActionSerializability: false,
      },
    }),
    EffectsModule.forRoot([OrchestrationEffects, LoginOrchestrationEffects, MepAuthenticateEffects]),
    StoreModule.forFeature(fromOrchestration.ORCHESTRATION_FEATURE_KEY, fromOrchestration.reducer),
    !env.environment.production ? StoreDevtoolsModule.instrument({ connectInZone: true }) : [],

    SharedMepAuthenticateDataAccessModule.forRoot(mepAuthenticateDataAccessConfig),
    HttpClientModule,
    TranslocoRootModule,
    SharedPlatformGainsightUtilModule
  ],
  providers: [
    {
      provide: ENVIRONMENT_TYPE,
      useFactory: () => env.environment.type,
    },
    {
      provide: ENVIRONMENT_REGION,
      useFactory: () => env.environment.region,
    },
    { provide: HTTP_INTERCEPTORS, useClass: ElectricalDomainAuthInterceptor, multi: true },
    WebViewService,
    {
     provide: LOCALE_ID,
      useFactory: () => getBrowserLanguage(),
      deps: [TranslocoService]
    }
  ],
  bootstrap: [AppComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AppModule {
  constructor(service: TranslocoService) {
    const language = getBrowserLanguage();
    service.setActiveLang(language);
  }
}

export function getBrowserLanguage(): string {
  let lang = getBrowserCultureLang();
  switch (lang) {
    case 'en-US':
    case 'en':
      return 'en-US';
    case 'nl':
      return 'nl';
    case 'de':
      return 'de';
    default:
      return 'en-US';
  }
}
