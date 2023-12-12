import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AnnotationsConfig } from './config/annotations.config';
import * as fromAnnotations from './+state/annotations.reducer';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { AnnotationsEffects } from './+state/annotations.effects';
import { AnnotationsBroadcastEffects } from './+state/annotations-broadcast.effects';
import { AnnotationsFacade } from './+state/annotations.facade';
import { AnnotationsService } from './services/annotations.service';
import { DrawingCompareService } from './services/drawing-compare.service';
import { MeasurementReportService } from './services/measurement-report.service';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromAnnotations.ANNOTATIONS_FEATURE_KEY, fromAnnotations.annotationsReducer),
    EffectsModule.forFeature([AnnotationsEffects, AnnotationsBroadcastEffects]),
  ],
  providers: [AnnotationsFacade, AnnotationsService, DrawingCompareService, MeasurementReportService],
})
export class SharedAnnotationsDataAccessModule {
  static forRoot(config: AnnotationsConfig): ModuleWithProviders<SharedAnnotationsDataAccessModule> {
    return {
      ngModule: SharedAnnotationsDataAccessModule,
      providers: [{ provide: AnnotationsConfig, useValue: config }],
    };
  }
}
