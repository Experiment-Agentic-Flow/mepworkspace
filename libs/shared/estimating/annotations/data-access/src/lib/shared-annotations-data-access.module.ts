import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { AnnotationsEffects } from './+state/annotations.effects';
import { AnnotationsFacade } from './+state/annotations.facade';
import * as fromAnnotations from './+state/annotations.reducer';
import { ConsumeAnnotationCommandsEffects } from './+state/consumers/consume-annotation-commands.effects';
import { AnnotationsApiService } from './api-services/annotations-api.service';
import { AnnotationsService } from './services/annotations.service';
import { featureScopeFactory } from './transloco.scope';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromAnnotations.ANNOTATIONS_FEATURE_KEY, fromAnnotations.annotationsReducer),
    EffectsModule.forFeature([AnnotationsEffects, ConsumeAnnotationCommandsEffects]),
    TranslocoModule,
  ],
  providers: [
    AnnotationsFacade,
    AnnotationsService,
    { provide: AnnotationsApi, useExisting: AnnotationsApiService },
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class SharedAnnotationsDataAccessModule {}
