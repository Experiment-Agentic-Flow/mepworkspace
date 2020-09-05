import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';

import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';

import { CloseoutEffects } from './+state/closeout.effects';
import { closeoutReducer, CLOSEOUT_FEATURE_KEY, initialCloseoutState } from './+state/closeout.reducer';
import { CloseoutConfig } from './config/closeoutConfig';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(CLOSEOUT_FEATURE_KEY, closeoutReducer, { initialState: initialCloseoutState }),
    EffectsModule.forFeature([CloseoutEffects])
  ]
})
export class HcuiCloseoutDataAccessModule {
  static forRoot(config: CloseoutConfig): ModuleWithProviders<HcuiCloseoutDataAccessModule> {
    return {
      ngModule: HcuiCloseoutDataAccessModule,
      providers: [{ provide: CloseoutConfig, useValue: config }]
    };
  }
}
