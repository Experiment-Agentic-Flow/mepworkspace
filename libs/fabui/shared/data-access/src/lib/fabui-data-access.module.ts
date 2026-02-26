import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { DataAccessEffects } from './+state/effects';
import { dataAccessReducer, FABUI_FEATURE_KEY, initialState } from './+state/reducer';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(FABUI_FEATURE_KEY, dataAccessReducer, { initialState: initialState }),
    EffectsModule.forFeature([DataAccessEffects]),
  ],
  providers: [],
})
export class FabuiDataAccessModule {}
