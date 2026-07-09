import { CanDeactivateFn, Route } from '@angular/router';
import { canDeactivate as sharedCanDeactivate, CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';
import { FileProcessingDashboardComponent } from './containers/file-processing-dashboard/file-processing-dashboard.component';
import { FileProcessingStepHeaderComponent } from './components/file-processing-step-header/file-processing-step-header.component';
import { MappingStepComponent } from './components/mapping-step/mapping-step.component';
import { BusinessRulesConfigurationStepComponent } from './components/business-rules-configuration-step/business-rules-configuration-step.component';
import { RawDataTransformationStepComponent } from './components/raw-data-transformation-step/raw-data-transformation-step.component';
import { MatchingComparisonStepComponent } from './components/matching-comparison-step/matching-comparison-step.component';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import {
  FileProcessingFacade,
  FileProcessingEffects,
  FILE_PROCESSING_FEATURE_KEY,
  fileProcessingReducer,
} from '@hcworkspace/building-materials/file-processing/data-access';
import { importProvidersFrom } from '@angular/core';
import { FileProcessingToastService } from './services/file-processing-toast.service';
import { StepStrategyRegistryService } from './services/step-strategy-registry.service';
import { FileProcessingNavigationService } from './services/file-processing-navigation.service';
import { FileProcessingStepLoadingService } from './services/file-processing-step-loading.service';
import { FileProcessingStepStateService } from './services/file-processing-step-state.service';
import { FileProcessingPermissionService } from './services/file-processing-permission.service';
const canDeactivate: CanDeactivateFn<CanComponentDeactivate> = (component, currentRoute, currentState, nextState) =>
  component ? sharedCanDeactivate(component, currentRoute, currentState, nextState) : true;
export const fileProcessingRoutes: Route[] = [
  {
    path: '',
    providers: [
      FileProcessingFacade,
      FileProcessingToastService,
      StepStrategyRegistryService,
      FileProcessingNavigationService,
      FileProcessingStepLoadingService,
      FileProcessingStepStateService,
      FileProcessingPermissionService,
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
        component: FileProcessingStepHeaderComponent,
        children: [
          {
            path: 'mapping',
            component: MappingStepComponent,
            canDeactivate: [canDeactivate],
          },
          {
            path: 'business-rules',
            component: BusinessRulesConfigurationStepComponent,
            canDeactivate: [canDeactivate],
          },
          {
            path: 'raw-data',
            component: RawDataTransformationStepComponent,
          },
          {
            path: 'matching-comparison',
            component: MatchingComparisonStepComponent,
          },
        ],
      },
    ],
  },
];
