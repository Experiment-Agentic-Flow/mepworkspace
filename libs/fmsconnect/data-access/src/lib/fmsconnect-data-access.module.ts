import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import * as fromFmsconnect from './+state/fmsconnect.reducer';
import { FmsconnectFacade } from './+state/fmsconnect.facade';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromFmsconnect.FMSCONNECT_FEATURE_KEY, fromFmsconnect.fmsconnectReducer),
  ],
  providers: [FmsconnectFacade],
})
export class FmsconnectDataAccessModule {}
