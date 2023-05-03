import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Route, RouterModule } from '@angular/router';
import { ContentLifecycleToolGridComponent } from './components/content-lifecycle-tool-grid/content-lifecycle-tool-grid.component';
import { ManufacturerEditingToolComponent } from './components/manufacturer-editing-tool/manufacturer-editing-tool.component';
import { SharedUserInterfaceToggleButtonModule } from '@hcworkspace/shared/user-interface/toggle-button';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { featureScopeName, featureScopeLoader } from './transloco.scope';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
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
} from 'devextreme-angular';
import { CanDeactivateGuard } from '@hcworkspace/shared/utilities/routing';

export const contentToolsFeatureRoutes: Route[] = [
  {
    path: 'contentLifeCycleTool',
    component: ContentLifecycleToolGridComponent,
    canDeactivate: [CanDeactivateGuard],
    data:{
      menuType: "Home",
      menuItemIds: ['menuContentLifecycle']
    }
  },
  {
    path: 'manufacturerEditingTool',
    component: ManufacturerEditingToolComponent,
    data:{
      menuType: "Home",
      menuItemIds: ['menuManufacturerEditing']
    }
  }
];

@NgModule({
  imports: [
    CommonModule,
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
  ],
  declarations: [ContentLifecycleToolGridComponent,ManufacturerEditingToolComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
})
export class ConstructionContentPortalContentToolsFeatureModule {}
