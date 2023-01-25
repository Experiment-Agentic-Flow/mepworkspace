import { JobManagementSummaryComponent } from './components/job-management-summary/job-management-summary.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Route, RouterModule } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxTooltipModule } from 'devextreme-angular';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { JobManagementFilterComponent } from './components/job-management-filter/job-management-filter.component';

export const jobManagementFeatureRoutes: Route[] = [
  {
    path: '',
    component: JobManagementSummaryComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(jobManagementFeatureRoutes),
    FormsModule,
    ReactiveFormsModule,
    TranslocoModule,
    TranslocoLocaleModule,
    DxTooltipModule,
    NgSelectModule,
    NgSelectModule
  ],
  declarations: [
    JobManagementSummaryComponent,
    JobManagementFilterComponent
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
})

export class ConstructionContentPortalJobManagementFeatureModule {}
