import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MEPGridOptionsDirective } from './components/mep-grid/configuration/mep-grid-options.directive';
import { ContentHostDirective } from './components/mep-grid/templates/content-host.directive';
import { MEPGridComponent } from './components/mep-grid/mep-grid.component';
import { MEPTemplateDirective } from './components/mep-grid/templates/mep-template.directive';
import { MEPCellNotificationDirective } from './components/mep-grid/templates/mep-cell-notification.directive';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import {
  DxCheckBoxModule,
  DxContextMenuModule,
  DxDataGridModule,
  DxListModule,
  DxScrollViewModule,
  DxSelectBoxModule,
  DxPopupModule,
  DxToolbarModule,
  DxTooltipModule
} from 'devextreme-angular';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { SharedUserInterfaceMepInfographicModule } from '@hcworkspace/shared/user-interface/mep-infographic';
import { MEPColumnPickerComponent } from './components/column-picker/column-picker.component';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { GroupingSelectionComponent } from './components/grouping-selection/grouping-selection.component';
import { GroupItemSelectorComponent } from './components/grouping-selection/group-item-selector/group-item-selector.component';
import { RouterModule } from '@angular/router'

@NgModule({
  imports: [
    CommonModule,
    DxDataGridModule,
    DxListModule,
    DxSelectBoxModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
    SharedUserInterfaceMepToolbarModule,
    DxContextMenuModule,
    DxCheckBoxModule,
    DxScrollViewModule,
    SharedUserInterfaceMepInfographicModule,
    DxToolbarModule,
    DxTooltipModule,
    DxPopupModule,
    RouterModule
  ],
  declarations: [
    MEPGridComponent,
    MEPGridOptionsDirective,
    MEPTemplateDirective,
    ContentHostDirective,
    MEPCellNotificationDirective,
    MEPColumnPickerComponent,
    GroupingSelectionComponent,
    GroupItemSelectorComponent,
  ],
  exports: [MEPGridComponent, MEPTemplateDirective, MEPCellNotificationDirective],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: featureScopeName,
        loader: featureScopeLoader,
      },
      multi: true,
    },
  ],
})
export class SharedUserInterfaceMepGridModule {}
