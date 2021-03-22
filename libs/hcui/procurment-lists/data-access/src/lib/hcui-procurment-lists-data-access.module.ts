import {
  initialProcurmentListsState,
  procurmentListsReducer,
  PROCURMENT_LISTS_FEATURE_KEY,
} from './+state/procurment-lists.reducer';
import { StoreModule } from '@ngrx/store';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(PROCURMENT_LISTS_FEATURE_KEY, procurmentListsReducer, {
      initialState: initialProcurmentListsState,
    }),
  ],
})
export class HcuiProcurmentListsDataAccessModule {}
