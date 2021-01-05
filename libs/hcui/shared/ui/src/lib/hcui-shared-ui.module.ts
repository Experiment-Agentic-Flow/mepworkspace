import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CreateCustomItemComponent } from './components/create-custom-item/create-custom-item.component';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { TranslocoModule } from '@ngneat/transloco';
import { NgSelectModule } from '@ng-select/ng-select';
import { ReactiveFormsModule } from '@angular/forms';
import { MEPGridOptionsDirective } from './components/mep-grid/configuration/mep-grid-options.directive';
import { ContentHostDirective } from './components/mep-grid/templates/content-host.directive';
import { MEPGridComponent } from './components/mep-grid/mep-grid.component';
import { CommonCellTemplatesComponent } from './components/mep-grid/templates/common/common-cell-templates.component';
import { CommonHeaderCellTemplatesComponent } from './components/mep-grid/templates/common/common-header-cell-templates.component';
import { MEPCellTemplateDirective } from './components/mep-grid/templates/mep-cell-template.directive';
import { DxDataGridModule } from 'devextreme-angular';
import { ItemCatalogDescriptionComponent } from './components/item-catalog-description/item-catalog-description.component';
import { ItemDetailsComponent } from './components/item-details/item-details.component';
import { MepEstimateFooterComponent } from './components/mep-estimate-footer/mep-estimate-footer.component';
import { NotificationBoxComponent } from './components/messages/notification-box/notification-box.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { WorkBreakdownSelectionComponent } from './components/work-breakdown-selection/work-breakdown-selection.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    UiCommonModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    NgSelectModule,
    ReactiveFormsModule,
    DxDataGridModule
  ],
  declarations: [
    CreateCustomItemComponent,
    ItemCatalogDescriptionComponent,
    MEPGridComponent,
    MEPGridOptionsDirective,
    MEPCellTemplateDirective,
    CommonHeaderCellTemplatesComponent,
    CommonCellTemplatesComponent,
    ContentHostDirective,
    ItemDetailsComponent,
    MepEstimateFooterComponent,
    NotificationBoxComponent,
    WorkBreakdownSelectionComponent
  ],
  exports: [
    CreateCustomItemComponent,
    ItemCatalogDescriptionComponent,
    MEPGridComponent,
    MEPCellTemplateDirective,
    ItemDetailsComponent,
    MepEstimateFooterComponent,
    NotificationBoxComponent,
    WorkBreakdownSelectionComponent
  ]
})
export class HcuiSharedUiModule {}
