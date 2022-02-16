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
    CommonModule,
    DxPopupModule,
    RouterModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    NgSelectModule,
    HcuiEstimatesFeatureModule,
  ],
  declarations: [JobsComponent, SubJobSelectorComponent],
  exports: [RouterModule, JobsComponent, SubJobSelectorComponent],
})
export class LivecountJobsFeatureModule {}
