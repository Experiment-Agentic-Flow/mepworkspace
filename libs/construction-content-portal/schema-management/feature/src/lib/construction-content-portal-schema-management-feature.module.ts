import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Route, RouterModule } from '@angular/router';
import { SchemaManagementGridComponent } from './components/schema-management-grid/schema-management-grid.component';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import {
  DxTooltipModule,
  DxTreeListModule,
  DxTemplateModule,
  DxButtonModule,
  DxPopoverModule,
  DxPopupModule,
  DxScrollViewModule,
  DxSelectBoxModule,
  DxTextBoxModule,
  DxDateBoxModule,
  DxTextAreaModule,
  DxDataGridModule,
  DxAccordionModule,
  DxDropDownButtonModule,
} from 'devextreme-angular';
import { ApprovalStatusCellTemplateComponent } from './components/schema-management-grid/templates/approval-status-cell-template.component';

export const schemaManagementFeatureRoutes: Route[] = [
  {
    path: '',
    component: SchemaManagementGridComponent,
  }
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(schemaManagementFeatureRoutes),
    TranslocoModule,
    DxTooltipModule,
    DxTreeListModule,
    DxTemplateModule,
    DxButtonModule,
    DxPopoverModule,
    DxPopupModule,
    DxScrollViewModule,
    DxSelectBoxModule,
    DxTextBoxModule,
    DxDateBoxModule,
    DxTextAreaModule,
    DxDataGridModule,
    DxAccordionModule,
    DxDropDownButtonModule,
  ],
  declarations: [
    SchemaManagementGridComponent,
    ApprovalStatusCellTemplateComponent
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
})
export class ConstructionContentPortalSchemaManagementFeatureModule {}
