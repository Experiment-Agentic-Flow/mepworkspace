import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { SharedUserInterfaceMepInfographicModule } from '@hcworkspace/shared/user-interface/mep-infographic';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import {
  DxCheckBoxModule,
  DxContextMenuModule,
  DxDataGridModule,
  DxListModule,
  DxScrollViewModule,
  DxSelectBoxModule,
  DxTooltipModule,
  DxTreeViewModule,
} from 'devextreme-angular';
import { MEPColumnPickerComponent } from './components/column-picker/column-picker.component';
import { GridFiltersCountComponent } from './components/grid-filters-count/grid-filters-count.component';
import { GridItemsCountComponent } from './components/grid-items-count/grid-items-count.component';
import { GroupItemSelectorComponent } from './components/grouping-selection/group-item-selector/group-item-selector.component';
import { GroupingSelectionComponent } from './components/grouping-selection/grouping-selection.component';
import { MEPGridOptionsDirective } from './components/mep-grid/configuration/mep-grid-options.directive';
import { MEPGridComponent } from './components/mep-grid/mep-grid.component';
import { CommonCellTemplatesComponent } from './components/mep-grid/templates/common/common-cell-templates.component';
import { CommonHeaderCellTemplatesComponent } from './components/mep-grid/templates/common/common-header-cell-templates.component';
import { ContentHostDirective } from './components/mep-grid/templates/content-host.directive';
import { MEPTemplateDirective } from './components/mep-grid/templates/mep-template.directive';
import { featureScopeFactory } from './transloco.scope';
import { SharedUserInterfaceMepGridNotificationsModule } from './shared-user-interface-mep-grid-notifications.module';
import { MepGridCellComponent } from './components/mep-grid/templates/mep-grid-cell.component';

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
    GridFiltersCountComponent,
    SharedUserInterfaceMepGridNotificationsModule,
    CommonCellTemplatesComponent,
    MepGridCellComponent,
  ],
  declarations: [
    MEPGridComponent,
    MEPGridOptionsDirective,
    MEPTemplateDirective,
    CommonHeaderCellTemplatesComponent,
    ContentHostDirective,
    MEPColumnPickerComponent,
    GroupingSelectionComponent,
    GroupItemSelectorComponent,
  ],
  exports: [
    MEPGridComponent,
    MEPTemplateDirective,
    MEPColumnPickerComponent,
    SharedUserInterfaceMepGridNotificationsModule,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class SharedUserInterfaceMepGridModule {}
