import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { McaaEffects } from './+state/mcaa.effects';
import { mcaaReducer, MCAA_FEATURE_KEY } from './+state/mcaa.reducer';
import { HcuiMcaaApi } from '@hcworkspace/hcui/mcaa/api';
import { HcuiMcaaApiService } from './api-services/hcui-mcaa-api.service';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(MCAA_FEATURE_KEY, mcaaReducer),
    EffectsModule.forFeature([McaaEffects]),
  ],
})
export class HcuiMcaaDataAccessModule {
  public static forRoot(): ModuleWithProviders<HcuiMcaaDataAccessModule> {
    return {
      ngModule: HcuiMcaaDataAccessModule,
      providers: [{ provide: HcuiMcaaApi, useExisting: HcuiMcaaApiService }],
    };
  }
}
