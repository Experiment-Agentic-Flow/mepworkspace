import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MEPGridOptionsDirective } from './components/mep-grid/configuration/mep-grid-options.directive';
import { ContentHostDirective } from './components/mep-grid/templates/content-host.directive';
import { MEPGridComponent } from './components/mep-grid/mep-grid.component';
import { CommonCellTemplatesComponent } from './components/mep-grid/templates/common/common-cell-templates.component';
import { CommonHeaderCellTemplatesComponent } from './components/mep-grid/templates/common/common-header-cell-templates.component';
import { MEPTemplateDirective } from './components/mep-grid/templates/mep-template.directive';
import { MEPCellNotificationDirective } from './components/mep-grid/templates/mep-cell-notification.directive';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import {
  DxCheckBoxModule,
  DxContextMenuModule,
  DxDataGridModule,
  DxListModule,
  DxScrollViewModule,
  DxSelectBoxModule,
  DxTooltipModule,
} from 'devextreme-angular';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { SharedUserInterfaceMepInfographicModule } from '@hcworkspace/shared/user-interface/mep-infographic';
import { MEPColumnPickerComponent } from './components/column-picker/column-picker.component';
import { featureScopeFactory } from './transloco.scope';
import { GroupingSelectionComponent } from './components/grouping-selection/grouping-selection.component';
import { GroupItemSelectorComponent } from './components/grouping-selection/group-item-selector/group-item-selector.component';
import { DxTreeViewModule } from 'devextreme-angular';
import { GridItemsCountComponent } from './components/grid-items-count/grid-items-count.component';

@NgModule({
  imports: [
    CommonModule,
    DxDataGridModule,
    DxListModule,
    DxSelectBoxModule,
    TranslocoModule,
    TranslocoLocaleModule,
    SharedUserInterfaceMepToolbarModule,
    DxContextMenuModule,
    DxCheckBoxModule,
    DxScrollViewModule,
    SharedUserInterfaceMepInfographicModule,
    DxTreeViewModule,
    DxTooltipModule,
    GridItemsCountComponent,
  ],
  declarations: [
    MEPGridComponent,
    MEPGridOptionsDirective,
    MEPTemplateDirective,
    CommonHeaderCellTemplatesComponent,
    CommonCellTemplatesComponent,
    ContentHostDirective,
    MEPCellNotificationDirective,
    MEPColumnPickerComponent,
    GroupingSelectionComponent,
    GroupItemSelectorComponent,
  ],
  exports: [MEPGridComponent, MEPTemplateDirective, MEPCellNotificationDirective, MEPColumnPickerComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class SharedUserInterfaceMepGridModule {}
