import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { AutocountEffects } from './+state/autocount.effects';
import { AUTOCOUNT_FEATURE_KEY, autocountReducer } from './+state/autocount.reducer';
@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(AUTOCOUNT_FEATURE_KEY, autocountReducer),
    EffectsModule.forFeature([AutocountEffects]),
  ],
})
export class SharedAutocountDataAccessModule {}
