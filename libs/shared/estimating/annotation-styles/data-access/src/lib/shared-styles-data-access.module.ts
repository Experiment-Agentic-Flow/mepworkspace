import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { AnnotationStylesApi } from '@hcworkspace/shared/estimating/annotation-styles/api';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { StylesEffects } from './+state/styles.effects';
import { StylesFacade } from './+state/styles.facade';
import * as fromStyles from './+state/styles.reducer';
import { AnnotationStylesApiService } from './api-services/annotation-styles-api.service';
import { StylesService } from './services/styles.service';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromStyles.STYLES_FEATURE_KEY, fromStyles.reducer),
    EffectsModule.forFeature([StylesEffects]),
  ],
  providers: [StylesFacade, StylesService, { provide: AnnotationStylesApi, useExisting: AnnotationStylesApiService }],
})
export class SharedStylesDataAccessModule {}
