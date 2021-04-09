import {
  initialProcurementListsState,
  procurementListsReducer,
  PROCUREMENT_LISTS_FEATURE_KEY,
} from './+state/procurement-lists.reducer';
import { StoreModule } from '@ngrx/store';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProcurementListsConfig } from './config/procurement-lists.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(PROCUREMENT_LISTS_FEATURE_KEY, procurementListsReducer, {
      initialState: initialProcurementListsState,
    }),
  ],
})
export class HcuiProcurementListsDataAccessModule {
  static forRoot(config: ProcurementListsConfig): ModuleWithProviders<HcuiProcurementListsDataAccessModule> {
    return {
      ngModule: HcuiProcurementListsDataAccessModule,
      providers: [{ provide: ProcurementListsConfig, useValue: config }],
    };
  }
}
