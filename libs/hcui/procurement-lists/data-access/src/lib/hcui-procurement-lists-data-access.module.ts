import {
  initialProcurementListsState,
  procurementListsReducer,
  PROCUREMENT_LISTS_FEATURE_KEY,
} from './+state/procurement-lists.reducer';
import { StoreModule } from '@ngrx/store';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(PROCUREMENT_LISTS_FEATURE_KEY, procurementListsReducer, {
      initialState: initialProcurementListsState,
    }),
  ],
})
export class HcuiProcurementListsDataAccessModule {}
