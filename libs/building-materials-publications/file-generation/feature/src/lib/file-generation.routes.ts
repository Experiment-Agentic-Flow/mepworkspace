import { importProvidersFrom } from '@angular/core';
import { Route } from '@angular/router';
import {
  FILE_GENERATION_FEATURE_KEY,
  FileGenerationEffects,
  FileGenerationFacade,
  fileGenerationReducer,
} from '@hcworkspace/building-materials-publications/file-generation/data-access';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { FilesDashboardComponent } from './components/files-dashboard/files-dashboard.component';
import { FileGenerationComponent } from './containers/file-generation.component';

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
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: FilesDashboardComponent },
      {
        path: 'wizard',
        loadComponent: () =>
          import('./components/generate-file-wizard/generate-file-wizard.component').then(
            (m) => m.GenerateFileWizardComponent
          ),
      },
    ],
  },
];
