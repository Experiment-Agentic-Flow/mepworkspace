import { APP_INITIALIZER, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppComponent } from './app.component';
import { RouterModule } from '@angular/router';
import { appRoutes } from './app.routes';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { DxTemplateModule } from 'devextreme-angular';
import {AuthGuard} from './auth-guard';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { BackendService, BuildingDataApiService, CurateSearchService, DataInitializerService } from '@hcworkspace/sysque/toolbelt/utils';
import { ApplyPanelDataEffects, ApplyPanelDataKey, ApplyPanelDataReducer, ToolbeltEffects, toolBeltFeatureKey, toolbeltReducer } from '@hcworkspace/sysque/toolbelt/feature';
import { PanelDataService } from 'libs/sysque/toolbelt/utils/src/lib/sysque-backend/panel-data.service';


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
      
      EffectsModule.forFeature([ToolbeltEffects,ApplyPanelDataEffects]),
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
    CurateSearchService
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
