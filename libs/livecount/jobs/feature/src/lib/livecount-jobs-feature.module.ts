import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { JobsComponent } from './containers/jobs/jobs.component';
import {
  HcuiEstimatesFeatureModule,
  EstimatesResolverService,
  UserResolverService,
} from '@hcworkspace/hcui/estimates/feature';
import { SubJobSelectorComponent } from './components/sub-job-selector/sub-job-selector.component';
import { DxPopupModule } from 'devextreme-angular';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { NgSelectModule } from '@ng-select/ng-select';
import { Route, RouterModule } from '@angular/router';
import { CopyJobComponent } from './components/copy-job/copy-job.component';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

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
    HcuiEstimatesFeatureModule,
    SharedLegacyUiModule,
    SharedUserInterfaceMepSpinnerModule,
  ],
  declarations: [JobsComponent, SubJobSelectorComponent, CopyJobComponent],
  exports: [RouterModule, JobsComponent, SubJobSelectorComponent],
})
export class LivecountJobsFeatureModule {}
