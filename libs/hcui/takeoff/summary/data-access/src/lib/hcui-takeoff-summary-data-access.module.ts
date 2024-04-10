import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { summaryReducer, SUMMARY_FEATURE_KEY, initialState } from './+state/summary.reducer';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { SummaryEffects } from './+state/summary.effects';
import { SignalREffects } from 'ngrx-signalr-core';
import * as fromManufacturerPriceUpdate from './+state/manufacturer-price-update/manufacturer-price-update.reducer';
import { ManufacturerPriceUpdateEffects } from './+state/manufacturer-price-update/manufacturer-price-update.effects';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(
      fromManufacturerPriceUpdate.MANUFACTURER_PRICE_UPDATE_KEY,
      fromManufacturerPriceUpdate.reducer,
      {
        initialState: fromManufacturerPriceUpdate.initialState,
      }
    ),
    StoreModule.forFeature(SUMMARY_FEATURE_KEY, summaryReducer, { initialState }),
    EffectsModule.forFeature([SignalREffects, SummaryEffects, ManufacturerPriceUpdateEffects]),
  ],
})
export class HcuiTakeoffSummaryDataAccessModule {}
