import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Route, RouterModule } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import {
  DxTooltipModule,
  DxTreeListModule,
  DxTemplateModule,
  DxButtonModule,
  DxPopoverModule,
  DxPopupModule,
  DxScrollViewModule,
  DxSelectBoxModule,
} from 'devextreme-angular';
import { featureScopeLoader, featureScopeName } from './transloco.scope';

import { JobManagementSummaryGridComponent } from './components/job-management-summary-grid/job-management-summary-grid.component';
import { JobImportComponent } from './components/job-import/job-import.component';
import { DndDirective } from './directives/dnd.directive';
import { AddNewManufacturerComponent } from './components/add-new-manufacturer/add-new-manufacturer.component';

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
    DxButtonModule,
    DxPopupModule,
    DxPopoverModule,
    DxScrollViewModule,
    DxSelectBoxModule,
  ],
  declarations: [
    JobManagementSummaryGridComponent,
    JobImportComponent,
    DndDirective,
    AddNewManufacturerComponent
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
