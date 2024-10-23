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
import { NgSelectModule } from '@ng-select/ng-select';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { DxPopupModule, DxSelectBoxModule, DxTextBoxModule } from 'devextreme-angular';
import { ChangeAssociatedProjectComponent } from './components/change-associated-project/change-associated-project.component';
import { CopyJobComponent } from './components/copy-job/copy-job.component';
import { ManageJobComponent } from './components/manage-job/manage-job.component';
import { SubJobSelectorComponent } from './components/sub-job-selector/sub-job-selector.component';
import { JobsComponent } from './containers/jobs/jobs.component';
import { JobsResolverService } from './services/jobs-resolver.service';
import { featureScopeFactory } from './transloco.scope';
import { CanDeactivateGuard } from '@hcworkspace/shared/utilities/routing';
import { StatusCellTemplateComponent } from './containers/jobs/configuration/templates/status-cell-template/status-cell-template.component';
import { StatusLookupCellTemplateComponent } from './containers/jobs/configuration/templates/status-cell-template/status-cell-lookup-template/status-cell-lookup-template.component';

export const jobsRoutes: Route[] = [
  {
    path: '',
    component: JobsComponent,
    canDeactivate: [CanDeactivateGuard],
    children: [
      {
        path: 'subjobs',
        component: SubJobSelectorComponent,
      },
    ],
    resolve: {
      JobsResolverService,
    },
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
    StatusLookupCellTemplateComponent
  ],
  exports: [RouterModule, JobsComponent, SubJobSelectorComponent],
  providers: [
    JobsResolverService,
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class LivecountJobsFeatureModule {}
