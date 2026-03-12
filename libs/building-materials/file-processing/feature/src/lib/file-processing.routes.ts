import { Route } from '@angular/router';
import { FileProcessingDashboardComponent } from './containers/file-processing-dashboard/file-processing-dashboard.component';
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
    providers: [
      FileProcessingFacade,
      importProvidersFrom(
        StoreModule.forFeature(FILE_PROCESSING_FEATURE_KEY, fileProcessingReducer),
        EffectsModule.forFeature([FileProcessingEffects])
      ),
    ],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: FileProcessingDashboardComponent },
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
    ],
  },
];
