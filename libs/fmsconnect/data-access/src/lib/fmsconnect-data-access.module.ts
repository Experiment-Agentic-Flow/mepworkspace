import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import * as fromFmsconnect from './+state/fmsconnect.reducer';
import { FmsconnectFacade } from './+state/fmsconnect.facade';
import { initialState } from './+state/fmsconnect.reducer';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromFmsconnect.FMSCONNECT_FEATURE_KEY, fromFmsconnect.fmsconnectReducer, {initialState}),
  ],
  providers: [FmsconnectFacade],
})
export class FmsconnectDataAccessModule {
  static forRoot(): ModuleWithProviders<FmsconnectDataAccessModule> {
    return {
      ngModule: FmsconnectDataAccessModule,
    }
  }
}
