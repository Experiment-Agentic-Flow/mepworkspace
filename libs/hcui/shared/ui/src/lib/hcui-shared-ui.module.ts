import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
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
import { ItemCatalogDescriptionComponent } from './components/item-catalog-description/item-catalog-description.component';
import { DxDataGridModule, DxNumberBoxModule } from 'devextreme-angular';
import { TakeoffItemQuantityComponent } from './components/takeoff-item-quantity/takeoff-item-quantity.component';
import { TakeoffPricingLaborComponent } from './components/takeoff-pricing-labor/takeoff-pricing-labor.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

@NgModule({
  imports: [
    CommonModule,
    UiCommonModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    NgSelectModule,
    ReactiveFormsModule,
    DxDataGridModule,
    DxNumberBoxModule,
    NgbTooltipModule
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
    TakeoffItemQuantityComponent,
    TakeoffPricingLaborComponent
  ],

  exports: [
    CreateCustomItemComponent,
    MEPGridComponent,
    MEPCellTemplateDirective,
    TakeoffItemQuantityComponent,
    TakeoffPricingLaborComponent,
    ItemCatalogDescriptionComponent
  ]
})
export class HcuiSharedUiModule {}
