import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { AutocountEffects } from './+state/autocount.effects';
import { AUTOCOUNT_FEATURE_KEY, autocountReducer } from './+state/autocount.reducer';
import { PatternConfig } from './config/pattern.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(AUTOCOUNT_FEATURE_KEY, autocountReducer),
    EffectsModule.forFeature([AutocountEffects]),
  ],
})
export class SharedAutocountDataAccessModule {
  static forRoot(config: PatternConfig): ModuleWithProviders<SharedAutocountDataAccessModule> {
    return {
      ngModule: SharedAutocountDataAccessModule,
      providers: [{ provide: PatternConfig, useValue: config }],
    };
  }
}
