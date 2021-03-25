import { WbsConfig } from './config/wbsConfig';
import { WbsEffects } from './+state/wbs.effects';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import * as fromWbs from './+state/wbs.reducer';
import { EffectsModule } from '@ngrx/effects';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromWbs.WBS_FEATURE_KEY, fromWbs.wbsReducer, {
      initialState: fromWbs.initialState
    }),
    EffectsModule.forFeature([WbsEffects])
  ]
})
export class HcuiWbsDataAccessModule {
  static forRoot(config: WbsConfig): ModuleWithProviders<HcuiWbsDataAccessModule> {
    return {
      ngModule: HcuiWbsDataAccessModule,
      providers: [{ provide: WbsConfig, useValue: config }]
    };
  }
}
