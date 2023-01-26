import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Route, RouterModule } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxTooltipModule, DxTreeListModule, DxTemplateModule } from 'devextreme-angular';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { JobManagementSummaryGridComponent } from './components/job-management-summary-grid/job-management-summary-grid.component';

export const jobManagementFeatureRoutes: Route[] = [
  {
    path: '',
    component: JobManagementSummaryGridComponent,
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
    DxTreeListModule,
    DxTemplateModule,
  ],
  declarations: [JobManagementSummaryGridComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
})
export class ConstructionContentPortalJobManagementFeatureModule {}
