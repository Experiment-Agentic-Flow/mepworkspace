import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromLoad from './+state/load.reducer';
import { LoadEffects } from './+state/load.effects';
import { LoadFacade } from './+state/load.facade';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { LoadDataAccessConfig } from './config/load.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromLoad.LOAD_FEATURE_KEY, fromLoad.loadReducer),
    EffectsModule.forFeature([LoadEffects]),
    BrowserModule,
    HttpClientModule,
  ],
  providers: [LoadFacade],
})
export class ElectricaldomainLoadDataAccessModule {
  static forRoot(config: LoadDataAccessConfig): ModuleWithProviders<ElectricaldomainLoadDataAccessModule> {
    return {
      ngModule: ElectricaldomainLoadDataAccessModule,
      providers: [{ provide: LoadDataAccessConfig, useValue: config }],
    };
  }
}
