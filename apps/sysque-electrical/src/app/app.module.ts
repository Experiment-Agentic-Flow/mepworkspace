/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppComponent } from './app.component';
import { RouterModule } from '@angular/router';
import { appRoutes } from './app.routes';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import {
  ToolbeltEffects,
  toolBeltFeatureKey,
  toolbeltReducer,
  ApplyPanelDataReducer,
  ApplyPanelDataEffects,
  ApplyPanelDataKey,
  ApplyIdKey,
  ApplyIdReducer,
  ApplyIdEffects,
  ImportScheduleKey,
  ImportScheduleReducer,
  ImportScheduleEffects,
} from '@hcworkspace/sysque/toolbelt/feature';

import { DxTemplateModule } from 'devextreme-angular';
import { AuthGuard } from './auth-guard';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { BackendService, PanelDataService, BuildingDataApiService, CurateSearchService, DataInitializerService, LocalStorageService } from '@hcworkspace/sysque/toolbelt/utils';
import { ConfigurationLocationKey, ConfigurationLocationReducer } from 'libs/sysque/toolbelt/feature/src/lib/+state/configuration-location/configuration-location-reducer';
import { ConfigurationLocationEffects } from 'libs/sysque/toolbelt/feature/src/lib/+state/configuration-location/configuration-location-effects';
import { ImportScheduleFacade } from 'libs/sysque/toolbelt/feature/src/lib/+state/import-schedule/import-schedule-facade';
import { ConfigurationLocationFacade } from 'libs/sysque/toolbelt/feature/src/lib/+state/configuration-location/configuration-location-facade';
import { CONFIGURATION_LOCATION_FACADE_TOKEN } from 'libs/sysque/toolbelt/data-access/src/lib/domain/facades-models/change-configuration-location-facade';
import { IMPORT_SCHEDULE_FACADE_TOKEN } from 'libs/sysque/toolbelt/data-access/src/lib/domain/facades-models/import-schedule-facade';
import { APPLY_ID_FACADE_TOKEN } from 'libs/sysque/toolbelt/data-access/src/lib/domain/facades-models/apply-id-facade';
import { ApplyIdFacade } from 'libs/sysque/toolbelt/feature/src/lib/+state/apply-id/apply-id-facade';
import { PanelDataFacade } from 'libs/sysque/toolbelt/feature/src/lib/+state/panel-data/panel-data-facade';
import { PANEL_DATA_FACADE_TOKEN } from 'libs/sysque/toolbelt/data-access/src/lib/domain/facades-models/panel-data-facade';

@NgModule({
  declarations: [AppComponent],
  imports: [
    DxTemplateModule,
    BrowserModule,
    RouterModule.forRoot(appRoutes),
    DxTemplateModule,
    HttpClientModule,
    StoreModule.forRoot({},
      {
        runtimeChecks: {
          strictActionImmutability: false,
          strictStateImmutability: false,
          strictStateSerializability: false,
        }
      }),
    EffectsModule.forRoot([]),
    StoreModule.forFeature(toolBeltFeatureKey, toolbeltReducer),
    StoreModule.forFeature(ApplyPanelDataKey, ApplyPanelDataReducer),
    StoreModule.forFeature(ApplyIdKey, ApplyIdReducer),
    StoreModule.forFeature(ImportScheduleKey, ImportScheduleReducer),
    StoreModule.forFeature(ConfigurationLocationKey, ConfigurationLocationReducer),

    EffectsModule.forFeature([
      ToolbeltEffects,
      ApplyPanelDataEffects,
      ApplyIdEffects,
      ImportScheduleEffects,
      ConfigurationLocationEffects]),
    StoreDevtoolsModule.instrument({ maxAge: 25 }),
  ],

  providers: [
    AuthGuard,
    DataInitializerService,
    BackendService,
    PanelDataService,
    HttpClient,
    DotNetRequestMessageService,
    BuildingDataApiService,
    CurateSearchService,
    LocalStorageService,
    [{ provide: CONFIGURATION_LOCATION_FACADE_TOKEN, useClass: ConfigurationLocationFacade },
    { provide: IMPORT_SCHEDULE_FACADE_TOKEN, useClass: ImportScheduleFacade },
    { provide: APPLY_ID_FACADE_TOKEN, useClass: ApplyIdFacade },
    { provide: PANEL_DATA_FACADE_TOKEN, useClass: PanelDataFacade },
    ]
  ],
  bootstrap: [AppComponent],
})
export class AppModule { }
