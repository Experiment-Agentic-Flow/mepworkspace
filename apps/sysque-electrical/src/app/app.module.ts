import { APP_INITIALIZER, NgModule } from '@angular/core';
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
  ImportScheduleEffects
} from '@hcworkspace/sysque/toolbelt/feature';

import { DxTemplateModule } from 'devextreme-angular';
import {AuthGuard} from './auth-guard';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { BackendService, PanelDataService, BuildingDataApiService, CurateSearchService, DataInitializerService, LocalStorageService } from '@hcworkspace/sysque/toolbelt/utils';


@NgModule({
  declarations: [AppComponent],
  imports: [
      DxTemplateModule,
      BrowserModule, 
      RouterModule.forRoot(appRoutes), 
      DxTemplateModule,
      HttpClientModule,
      StoreModule.forRoot( {},
        { runtimeChecks:{
          strictActionImmutability: false,
          strictStateImmutability: false,
          strictStateSerializability: false,
}}),
      EffectsModule.forRoot([]),
      StoreModule.forFeature(toolBeltFeatureKey, toolbeltReducer),
      StoreModule.forFeature(ApplyPanelDataKey, ApplyPanelDataReducer),
      StoreModule.forFeature(ApplyIdKey, ApplyIdReducer),
      StoreModule.forFeature(ImportScheduleKey, ImportScheduleReducer),

      EffectsModule.forFeature([
        ToolbeltEffects, 
        ApplyPanelDataEffects, 
        ApplyIdEffects,
        ImportScheduleEffects]),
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
    LocalStorageService
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
