import { TypicalsEffects } from './+state/typicals.effects';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { NgModule } from '@angular/core';
import * as fromTypicals from './+state/typicals.reducer';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromTypicals.TYPICALS_FEATURE_KEY, fromTypicals.typicalsReducer, {
      initialState: fromTypicals.initialState,
    }),
    EffectsModule.forFeature([TypicalsEffects]),
  ],
})
export class HcuiTypicalsDataAccessModule {}
