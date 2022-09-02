import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { AutocountEffects } from './+state/autocount.effects';
import { autocountReducer, AUTOCOUNT_FEATURE_KEY } from './+state/autocount.reducer';
import { AutocountConfig } from './config/autocount.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(AUTOCOUNT_FEATURE_KEY, autocountReducer),
    EffectsModule.forFeature([AutocountEffects]),
  ],
})
export class SharedAutocountDataAccessModule {
  static forRoot(config: AutocountConfig): ModuleWithProviders<SharedAutocountDataAccessModule> {
    return {
      ngModule: SharedAutocountDataAccessModule,
      providers: [{ provide: AutocountConfig, useValue: config }],
    };
  }
}
