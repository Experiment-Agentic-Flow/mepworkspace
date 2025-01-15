import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { SxmobileRequisitionsEffects } from './+state/requisitions.effects';
import { SxmobileRequisitionsFacade } from './+state/requisitions.facade';
import * as fromRequisitions from './+state/requisitions.reducer';
import { initialState, requisitionsReducer } from './+state/requisitions.reducer';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromRequisitions.REQUISITIONS_FEATURE_KEY, requisitionsReducer, { initialState }),
    EffectsModule.forFeature([SxmobileRequisitionsEffects]),
  ],
  providers: [SxmobileRequisitionsFacade],
})
export class SxmobileRequisitionsDataAccessModule {}
