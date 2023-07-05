import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Route, RouterModule } from '@angular/router';
import { ContentLifecycleToolGridComponent } from './components/content-lifecycle-tool-grid/content-lifecycle-tool-grid.component';
import { ManufacturerEditingToolComponent } from './components/manufacturer-editing-tool/manufacturer-editing-tool.component';
import { SharedUserInterfaceToggleButtonModule } from '@hcworkspace/shared/user-interface/toggle-button';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { featureScopeName, featureScopeLoader } from './transloco.scope';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { CanDeactivateGuard } from '@hcworkspace/shared/utilities/routing';
import {
  DxButtonModule,
  DxSwitchModule,
  DxTreeListModule,
  DxListModule,
  DxTileViewModule,
  DxTooltipModule,
  DxTemplateModule,
  DxScrollViewModule,
  DxSelectBoxModule,
  DxTextBoxModule,
  DxDateBoxModule,
  DxTextAreaModule,
  DxDataGridModule,
  DxFormModule,
  DxPopupModule,
  DxPopoverModule,
} from 'devextreme-angular';
import { PropertyHeaderEditingToolComponent } from './components/property-header-editing-tool/property-header-editing-tool.component';
import { PropertyValueEditingToolComponent } from './components/property-value-editing-tool/property-value-editing-tool.component';
import { SchemaManagementGridComponent } from './components/schema-management-grid/schema-management-grid.component';
import { SharedUserInterfaceMepChipsModule } from '@hcworkspace/shared/user-interface/mep-chips';
import { EditClassificationComponent } from './components/edit-classification/edit-classification.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { SearchEditToolComponent } from './components/search-edit-tool/search-edit-tool.component';
import { SearchEditComponent } from './components/search-edit/search-edit.component';
import { SharedContentUnifiedSearchFeatureModule } from '@hcworkspace/shared/content/unified-search/feature';
import { ApprovalStatusCellTemplateComponent } from './components/schema-management-grid/templates/approval-status-cell-template.component';

export const contentToolsFeatureRoutes: Route[] = [
  {
    path: 'contentLifeCycleTool',
    component: ContentLifecycleToolGridComponent,
    canDeactivate: [CanDeactivateGuard],
    data: {
      menuType: 'Home',
      menuItemIds: ['menuContentLifecycle'],
    },
  },
  {
    path: 'manufacturerEditingTool',
    component: ManufacturerEditingToolComponent,
    canDeactivate: [CanDeactivateGuard],
    data: {
      menuType: 'Home',
      menuItemIds: ['menuManufacturerEditing'],
    },
  },
  {
    path: 'propertyHeaderEditingTool',
    component: PropertyHeaderEditingToolComponent,
    data: {
      menuType: 'Home',
      menuItemIds: ['menuPropertyHeader'],
    },
  },
  {
    path: 'propertyValueEditingTool',
    component: PropertyValueEditingToolComponent,
    data: {
      menuType: 'Home',
      menuItemIds: ['menuPropertyValueEditing'],
    },
  },
  {
    path: 'editClassification',
    component: EditClassificationComponent,
    data: {
      menuType: 'Home',
      menuItemIds: ['menuSearchEditClassification'],
    },
  },
  {
    path: 'editComponent',
    component: SearchEditToolComponent,
    data: {
      menuType: 'Home',
      menuItemIds: ['menuSearchEditComponent'],
    },
  },
  {
    path: 'schemaManagement',
    component: SchemaManagementGridComponent,
    data: {
      menuType: 'Home',
      menuItemIds: ['menuSchemaManagement'],
    },
  },
];

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule.forChild(contentToolsFeatureRoutes),
    DxTreeListModule,
    DxSwitchModule,
    DxButtonModule,
    DxListModule,
    DxTileViewModule,
    SharedUserInterfaceToggleButtonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    DxScrollViewModule,
    DxSelectBoxModule,
    DxTextBoxModule,
    DxDateBoxModule,
    DxTextAreaModule,
    DxDataGridModule,
    DxTooltipModule,
    DxTemplateModule,
    SharedUserInterfaceMepChipsModule,
    DxPopupModule,
    DxFormModule,
    NgSelectModule,
    DxPopoverModule,
    SharedContentUnifiedSearchFeatureModule,
  ],
  declarations: [
    ContentLifecycleToolGridComponent,
    ManufacturerEditingToolComponent,
    PropertyHeaderEditingToolComponent,
    PropertyValueEditingToolComponent,
    EditClassificationComponent,
    SearchEditToolComponent,
    SearchEditComponent,
    SchemaManagementGridComponent,
    ApprovalStatusCellTemplateComponent,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
})
export class ConstructionContentPortalContentToolsFeatureModule {}
