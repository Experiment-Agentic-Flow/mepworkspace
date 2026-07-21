import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromProject from './+state/project.reducer';
import { ProjectEffects } from './+state/project.effects';
import { ProjectFacade } from './+state/project.facade';
import { ControlPanelDataAccessConfig } from './config/controlpanel.config';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClient, HttpClientModule } from '@angular/common/http';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromProject.PROJECT_FEATURE_KEY, fromProject.projectReducer),
    EffectsModule.forFeature([ProjectEffects]),
    BrowserModule,
    HttpClientModule,
  ],
  providers: [ProjectFacade],
})
export class ElectricaldomainControlpanelDataAccessModule {
  static forRoot(
    config: ControlPanelDataAccessConfig
  ): ModuleWithProviders<ElectricaldomainControlpanelDataAccessModule> {
    return {
      ngModule: ElectricaldomainControlpanelDataAccessModule,
      providers: [{ provide: ControlPanelDataAccessConfig, useValue: config }],
    };
  }
}
