import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';

import { ItemFormCostRowComponent } from './item-form-cost-row/item-form-cost-row.component';
import { ItemFormGrandRowComponent } from './item-form-grand-row/item-form-grand-row.component';
import { ItemFormItemRowComponent } from './item-form-item-row/item-form-item-row.component';
import { FormsModule } from '@angular/forms';

import { AddEstimateItemComponent } from './add-estimate-item/add-estimate-item.component';
import { ChooseWbsItemComponent } from './choose-wbsitem/choose-wbsitem.component';
import { TakeoffItemsComponent } from './add-estimate-item/takeoff-items/takeoff-items.component';
import { EstimateWbsItemRowComponent } from './add-estimate-item/estimate-wbs-items/estimate-wbs-item-row/estimate-wbs-item-row.component';
import { EstimateWbsItemContainerComponent } from './add-estimate-item/estimate-wbs-items/estimate-wbs-item-container/estimate-wbs-item-container.component';
import { EstimateClItemRowComponent } from './add-estimate-item/estimate-cl-items/estimate-cl-item-row/estimate-cl-item-row.component';
import { AttributeComponent } from './add-estimate-item/attributes/attribute/attribute.component';
import { ContentTreeComponent } from './content-tree/content-tree.component';

import { ScrollingModule } from '@angular/cdk/scrolling';
import { DataEntryComponent } from './data-entry/data-entry.component';
import { WbsRowComponent } from './wbs-row/wbs-row';

@NgModule({
  imports: [
    CommonModule,
    UiCommonModule,
    UtilsCommonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    FormsModule,
    ScrollingModule,
  ],
  declarations: [
    EstimateWbsItemRowComponent,
    EstimateWbsItemContainerComponent,
    EstimateClItemRowComponent,
    AddEstimateItemComponent,
    ChooseWbsItemComponent,
    TakeoffItemsComponent,
    AttributeComponent,
    ItemFormItemRowComponent,
    ItemFormCostRowComponent,
    ItemFormGrandRowComponent,
    ContentTreeComponent,
    DataEntryComponent,
    WbsRowComponent,
  ],
  exports: [
    EstimateWbsItemRowComponent,
    EstimateWbsItemContainerComponent,
    EstimateClItemRowComponent,
    AddEstimateItemComponent,
    ChooseWbsItemComponent,
    TakeoffItemsComponent,
    AttributeComponent,
    ItemFormItemRowComponent,
    ItemFormCostRowComponent,
    ItemFormGrandRowComponent,
    ContentTreeComponent,
    DataEntryComponent,
    WbsRowComponent,
  ],
})
export class TwineSharedComponentsModule {}
