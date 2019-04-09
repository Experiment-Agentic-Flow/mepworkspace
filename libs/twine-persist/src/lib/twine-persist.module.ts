import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import {
  SYSTEMWBSES_FEATURE_KEY,
  initialSystemWbsesState as systemwbsesInitialState,
  systemwbsesReducer
} from './+state/systemwbses/systemwbses.reducer';
import { SystemwbsesEffects } from './+state/systemwbses/systemwbses.effects';
import {
  COSTLIBRARIES_FEATURE_KEY,
  initialState as costlibrariesInitialState,
  costlibrariesReducer
} from './+state/costlibraries/costlibraries.reducer';
import { CostlibrariesEffects } from './+state/costlibraries/costlibraries.effects';
import { CostlibrariesFacade } from './+state/costlibraries/costlibraries.facade';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(SYSTEMWBSES_FEATURE_KEY, systemwbsesReducer, { initialState: systemwbsesInitialState }),
    EffectsModule.forFeature([SystemwbsesEffects]),
    StoreModule.forFeature(COSTLIBRARIES_FEATURE_KEY, costlibrariesReducer, {
      initialState: costlibrariesInitialState
    }),
    EffectsModule.forFeature([CostlibrariesEffects])
  ],
  providers: [CostlibrariesFacade]
})
export class TwinePersistModule {}
