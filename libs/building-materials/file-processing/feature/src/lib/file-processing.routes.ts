import { Route } from '@angular/router';
import { FileProcessingComponent } from './containers/file-processing.component';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import {
  FileProcessingFacade,
  FileProcessingEffects,
  FILE_PROCESSING_FEATURE_KEY,
  fileProcessingReducer,
} from '@hcworkspace/building-materials/file-processing/data-access';
import { importProvidersFrom } from '@angular/core';

export const fileProcessingRoutes: Route[] = [
  {
    path: '',
    component: FileProcessingComponent,
    providers: [
      FileProcessingFacade,
      importProvidersFrom(
        StoreModule.forFeature(FILE_PROCESSING_FEATURE_KEY, fileProcessingReducer),
        EffectsModule.forFeature([FileProcessingEffects])
      ),
    ],
  },
];
