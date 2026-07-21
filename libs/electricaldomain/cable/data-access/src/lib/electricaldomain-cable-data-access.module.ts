import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromCable from './+state/cable.reducer';
import { CableEffects } from './+state/cable.effects';
import { CableFacade } from './+state/cable.facade';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { CableDataAccessConfig } from './config/cable.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromCable.CABLE_FEATURE_KEY, fromCable.cableReducer),
    EffectsModule.forFeature([CableEffects]),
    BrowserModule,
    HttpClientModule,
  ],
  providers: [CableFacade],
})
export class ElectricaldomainCableDataAccessModule {
  static forRoot(config: CableDataAccessConfig): ModuleWithProviders<ElectricaldomainCableDataAccessModule> {
    return {
      ngModule: ElectricaldomainCableDataAccessModule,
      providers: [{ provide: CableDataAccessConfig, useValue: config }],
    };
  }
}
