import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { DrawingCompareApiService } from './api-services/drawing-compare-api.service';
import { StoreModule } from '@ngrx/store';
import { DrawingCompareFacade } from './+state/drawing-compare.facade';
import * as fromDrawingCompare from './+state/drawing-compare.reducer';
import { DrawingCompareConfig } from './config/drawing-compare.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromDrawingCompare.DRAWING_COMPARE_FEATURE_KEY, fromDrawingCompare.drawingCompareReducer),
  ],
  providers: [
    DrawingCompareFacade,
    { provide: DrawingCompareApi, useExisting: DrawingCompareApiService }
  ],
})
export class SharedEstimatingDrawingCompareDataAccessModule {
  static forRoot(config: DrawingCompareConfig): ModuleWithProviders<SharedEstimatingDrawingCompareDataAccessModule> {
    return {
      ngModule: SharedEstimatingDrawingCompareDataAccessModule,
      providers: [{ provide: DrawingCompareConfig, useValue: config }],
    };
  }
}
