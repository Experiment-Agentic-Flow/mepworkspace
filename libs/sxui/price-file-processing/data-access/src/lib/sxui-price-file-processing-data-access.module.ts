import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromPriceFileProcessing from './+state/price-file-processing.reducer';
import { PriceFileProcessingEffects } from './+state/price-file-processing.effects';
import { PriceFileProcessingFacade } from './+state/price-file-processing.facade';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(
      fromPriceFileProcessing.PRICE_FILE_PROCESSING_FEATURE_KEY,
      fromPriceFileProcessing.priceFileProcessingReducer
    ),
    EffectsModule.forFeature([PriceFileProcessingEffects]),
  ],
  providers: [PriceFileProcessingFacade],
})
export class SxuiPriceFileProcessingDataAccessModule {}
