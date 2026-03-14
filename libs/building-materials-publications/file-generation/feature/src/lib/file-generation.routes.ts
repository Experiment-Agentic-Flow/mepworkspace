import { Route } from '@angular/router';
import { FileGenerationComponent } from './containers/file-generation.component';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import {
  FileGenerationFacade,
  FileGenerationEffects,
  FILE_GENERATION_FEATURE_KEY,
  fileGenerationReducer,
} from '@hcworkspace/building-materials-publications/file-generation/data-access';
import { importProvidersFrom } from '@angular/core';

export const fileGenerationRoutes: Route[] = [
  {
    path: '',
    component: FileGenerationComponent,
    providers: [
      FileGenerationFacade,
      importProvidersFrom(
        StoreModule.forFeature(FILE_GENERATION_FEATURE_KEY, fileGenerationReducer),
        EffectsModule.forFeature([FileGenerationEffects])
      ),
    ],
  },
];
