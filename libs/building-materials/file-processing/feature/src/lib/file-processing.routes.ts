import { Route } from '@angular/router';
import { FileProcessingComponent } from './containers/file-processing.component';
import { FileProcessingHeaderComponent } from './components/file-processing-header/file-processing-header.component';
import { MappingStepComponent } from './components/mapping-step/mapping-step.component';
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
  {
    path: ':fileId',
    component: FileProcessingHeaderComponent,
    providers: [
      FileProcessingFacade,
      importProvidersFrom(
        StoreModule.forFeature(FILE_PROCESSING_FEATURE_KEY, fileProcessingReducer),
        EffectsModule.forFeature([FileProcessingEffects])
      ),
    ],
    children: [
      {
        path: 'mapping',
        component: MappingStepComponent,
      },
      {
        path: '',
        redirectTo: 'mapping',
        pathMatch: 'full',
      },
    ],
  },
];
