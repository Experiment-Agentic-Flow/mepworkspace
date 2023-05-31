import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { AutocountEffects } from './+state/autocount.effects';
import { autocountReducer, AUTOCOUNT_FEATURE_KEY } from './+state/autocount.reducer';
import { QuickcountEffects } from './+state/quickcount/quickcount.effects';
import { quickcountReducer, QUICKCOUNT_FEATURE_KEY } from './+state/quickcount/quickcount.reducer';
import { PatternConfig } from './config/pattern.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(AUTOCOUNT_FEATURE_KEY, autocountReducer),
    StoreModule.forFeature(QUICKCOUNT_FEATURE_KEY, quickcountReducer),
    EffectsModule.forFeature([AutocountEffects]),
    EffectsModule.forFeature([QuickcountEffects]),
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
