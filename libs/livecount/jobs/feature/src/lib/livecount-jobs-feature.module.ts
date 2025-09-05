import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Route, RouterModule } from '@angular/router';
import {
  ESTIMATES_FEATURE_KEY,
  EstimatesEffects,
  SharedEstimatesDataAccessModule,
  initialState,
  reducer,
} from '@hcworkspace/shared/estimating/estimates/data-access';
import { SharedEstimatingEstimatesFeatureModule } from '@hcworkspace/shared/estimating/estimates/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedPlatformProjectsFeatureModule } from '@hcworkspace/shared/platform/projects/feature';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SharedEstimatesIndustriesDataAccessModule } from '@hcworkspace/shared/estimating/industries/data-access';
import { canDeactivate } from '@hcworkspace/shared/utilities/routing';
import { NgSelectModule } from '@ng-select/ng-select';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { DxPopupModule, DxSelectBoxModule, DxTextBoxModule } from 'devextreme-angular';
import { ChangeAssociatedProjectComponent } from './components/change-associated-project/change-associated-project.component';
import { CopyJobComponent } from './components/copy-job/copy-job.component';
import { ManageJobComponent } from './components/manage-job/manage-job.component';
import { SubJobSelectorComponent } from './components/sub-job-selector/sub-job-selector.component';
import { StatusCellTemplateComponent } from './containers/jobs/configuration/templates/status-cell-template/status-cell-template.component';
import { JobsComponent } from './containers/jobs/jobs.component';
import { jobsResolver } from './resolvers/jobs-resolver';
import { featureScopeFactory } from './transloco.scope';

export const jobsRoutes: Route[] = [
  {
    path: '',
    component: JobsComponent,
    canDeactivate: [canDeactivate],
    children: [
      {
        path: 'subjobs',
        component: SubJobSelectorComponent,
      },
    ],
    resolve: [jobsResolver],
  },
];

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    FormsModule,
    ReactiveFormsModule,
    DxPopupModule,
    DxSelectBoxModule,
    DxTextBoxModule,
    RouterModule,
    NgSelectModule,
    SharedLegacyUiModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedEstimatesDataAccessModule,
    SharedEstimatingEstimatesFeatureModule,
    SharedPlatformProjectsFeatureModule,
    SharedEstimatesIndustriesDataAccessModule,
    StoreModule.forFeature(ESTIMATES_FEATURE_KEY, reducer, { initialState: initialState }),
    EffectsModule.forFeature([EstimatesEffects]),
  ],
  declarations: [
    JobsComponent,
    SubJobSelectorComponent,
    CopyJobComponent,
    ManageJobComponent,
    ChangeAssociatedProjectComponent,
    StatusCellTemplateComponent,
  ],
  exports: [RouterModule, JobsComponent, SubJobSelectorComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class LivecountJobsFeatureModule {}
