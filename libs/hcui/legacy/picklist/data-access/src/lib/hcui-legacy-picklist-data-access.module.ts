import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';

import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';

import { PicklistDataAccessConfig } from './config/picklist.config';
import { picklistsReducer, PICKLISTS_FEATURE_KEY } from './+state/picklists.reducer';
import { PicklistsEffects } from './+state/picklists.effects';
import { PicklistsFacade } from './+state/picklists.facade';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(PICKLISTS_FEATURE_KEY, picklistsReducer),
    EffectsModule.forFeature([PicklistsEffects]),
  ],
})
export class HcuiLegacyPicklistDataAccessModule {
  static forRoot(config: PicklistDataAccessConfig): ModuleWithProviders<HcuiLegacyPicklistDataAccessModule> {
    return {
      ngModule: HcuiLegacyPicklistDataAccessModule,
      providers: [PicklistsFacade, { provide: PicklistDataAccessConfig, useValue: config }],
    };
  }
}
