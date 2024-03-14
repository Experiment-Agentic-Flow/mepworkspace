import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { McaaEffects } from './+state/mcaa.effects';
import { mcaaReducer, MCAA_FEATURE_KEY } from './+state/mcaa.reducer';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(MCAA_FEATURE_KEY, mcaaReducer),
    EffectsModule.forFeature([McaaEffects]),
  ],
})
export class HcuiMcaaDataAccessModule {}
