import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromSupply from './+state/supply.reducer';
import { SupplyEffects } from './+state/supply.effects';
import { SupplyFacade } from './+state/supply.facade';
import { SupplyDataAccessConfig } from './config/supply.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromSupply.SUPPLY_FEATURE_KEY, fromSupply.supplyReducer),
    EffectsModule.forFeature([SupplyEffects]),
  ],
  providers: [SupplyFacade],
})
export class ElectricaldomainSupplyDataAccessModule {
  static forRoot(config: SupplyDataAccessConfig): ModuleWithProviders<ElectricaldomainSupplyDataAccessModule> {
  return {
    ngModule: ElectricaldomainSupplyDataAccessModule,
    providers: [{ provide: SupplyDataAccessConfig, useValue: config }]
  };
}}
