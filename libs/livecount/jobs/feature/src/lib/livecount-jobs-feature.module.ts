import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Route, RouterModule } from '@angular/router';
import { EstimatesResolverService, UserResolverService } from '@hcworkspace/hcui/estimates/feature';
import { SharedEstimatingEstimatesFeatureModule } from '@hcworkspace/shared/estimating/estimates/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxPopupModule } from 'devextreme-angular';
import { CopyJobComponent } from './components/copy-job/copy-job.component';
import { SubJobSelectorComponent } from './components/sub-job-selector/sub-job-selector.component';
import { JobsComponent } from './containers/jobs/jobs.component';
import { ManageJobComponent } from './components/manage-job/manage-job.component';

export const jobsRoutes: Route[] = [
  {
    path: '',
    component: JobsComponent,
    children: [
      {
        path: 'subjobs',
        component: SubJobSelectorComponent,
      },
    ],
    resolve: {
      EstimatesResolverService,
      user: UserResolverService,
    },
  },
];

@NgModule({
  imports: [
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    DxPopupModule,
    RouterModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
    NgSelectModule,
    SharedLegacyUiModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedEstimatingEstimatesFeatureModule,
  ],
  declarations: [JobsComponent, SubJobSelectorComponent, CopyJobComponent, ManageJobComponent],
  exports: [RouterModule, JobsComponent, SubJobSelectorComponent],
})
export class LivecountJobsFeatureModule {}
