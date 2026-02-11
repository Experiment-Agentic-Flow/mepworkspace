import { TypicalsEffects } from './+state/typicals.effects';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { NgModule } from '@angular/core';
import * as fromTypicals from './+state/typicals.reducer';
import { TypicalsApiService } from './api-services/typicals-api.service';
import { TypicalsApi } from '@hcworkspace/hcui/takeoff/typicals/api';
@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromTypicals.TYPICALS_FEATURE_KEY, fromTypicals.typicalsReducer, {
      initialState: fromTypicals.initialState,
    }),
    EffectsModule.forFeature([TypicalsEffects]),
  ],
  providers: [{ provide: TypicalsApi, useExisting: TypicalsApiService }],
})
export class HcuiTypicalsDataAccessModule {}
