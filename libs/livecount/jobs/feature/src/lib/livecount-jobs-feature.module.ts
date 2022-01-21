import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { JobsComponent } from './containers/jobs/jobs.component';
import { HcuiEstimatesFeatureModule } from '@hcworkspace/hcui/estimates/feature';
import { SelectJobComponent } from './components/select-job/select-job.component';
import { DxPopupModule } from 'devextreme-angular';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { NgSelectModule } from '@ng-select/ng-select';
import { Route, RouterModule } from '@angular/router';

export const subJobsRoutes: Route[] = [
  {
    path: 'subjobs',
    component: SelectJobComponent,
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
  declarations: [JobsComponent, SelectJobComponent],
  exports: [RouterModule, JobsComponent, SelectJobComponent],
})
export class LivecountJobsFeatureModule {}
