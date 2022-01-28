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

const subJobsRoutes: Route[] = [
  {
    path: 'subjobs',
    component: SubJobSelectorComponent,
  },
];

export const jobsRoutes: Route[] = [
  {
    path: '',
    component: JobsComponent,
    children: [...subJobsRoutes],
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
    TranslocoModule,
    TranslocoLocaleModule.init(),
    NgSelectModule,
    HcuiEstimatesFeatureModule,
    RouterModule.forChild(subJobsRoutes),
  ],
  declarations: [JobsComponent, SubJobSelectorComponent],
  exports: [RouterModule, JobsComponent, SubJobSelectorComponent],
})
export class LivecountJobsFeatureModule {}
