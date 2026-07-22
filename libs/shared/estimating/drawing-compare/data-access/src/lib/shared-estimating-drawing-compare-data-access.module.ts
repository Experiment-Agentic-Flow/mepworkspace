import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { DrawingCompareApiService } from './api-services/drawing-compare-api.service';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { DrawingCompareEffects } from './+state/drawing-compare.effects';
import { DrawingCompareFacade } from './+state/drawing-compare.facade';
import * as fromDrawingCompare from './+state/drawing-compare.reducer';
import { DrawingCompareServiceConfig } from './config/drawing-compare-service.config';
import { featureScopeFactory } from './transloco.scope';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromDrawingCompare.DRAWING_COMPARE_FEATURE_KEY, fromDrawingCompare.drawingCompareReducer),
    EffectsModule.forFeature([DrawingCompareEffects]),
    TranslocoModule,
  ],
  providers: [
    DrawingCompareFacade,
    { provide: DrawingCompareApi, useExisting: DrawingCompareApiService },
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class SharedEstimatingDrawingCompareDataAccessModule {
  static forRoot(
    config: DrawingCompareServiceConfig
  ): ModuleWithProviders<SharedEstimatingDrawingCompareDataAccessModule> {
    return {
      ngModule: SharedEstimatingDrawingCompareDataAccessModule,
      providers: [{ provide: DrawingCompareServiceConfig, useValue: config }],
    };
  }
}
