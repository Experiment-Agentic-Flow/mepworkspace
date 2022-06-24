import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

import { ItemFormCostRowComponent } from '@hcworkspace/ecui/shared/components';
import { ItemFormGrandRowComponent } from '@hcworkspace/ecui/shared/components';
import { ItemFormItemRowComponent } from '@hcworkspace/ecui/shared/components';
import { FormsModule } from '@angular/forms'; 

import { AddEstimateItemComponent } from './add-estimate-item/add-estimate-item.component';
import { TakeoffItemsComponent } from './add-estimate-item/takeoff-items/takeoff-items.component';
import { EstimateWbsItemRowComponent } from './add-estimate-item/estimate-wbs-items/estimate-wbs-item-row/estimate-wbs-item-row.component';
import { EstimateWbsItemContainerComponent } from './add-estimate-item/estimate-wbs-items/estimate-wbs-item-container/estimate-wbs-item-container.component';
import { EstimateClItemRowComponent } from './add-estimate-item/estimate-cl-items/estimate-cl-item-row/estimate-cl-item-row.component';
import { AttributeComponent } from './add-estimate-item/attributes/attribute/attribute.component';
import { ContentTreeComponent } from './content-tree/content-tree.component';

import { ScrollingModule } from '@angular/cdk/scrolling';

@NgModule({
  imports: [
    CommonModule,
    UiCommonModule,
    UtilsCommonModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    FormsModule,
    ScrollingModule
  ],
  declarations: [
    EstimateWbsItemRowComponent,
    EstimateWbsItemContainerComponent,
    EstimateClItemRowComponent,
    AddEstimateItemComponent,
    TakeoffItemsComponent,
    AttributeComponent,
    ItemFormItemRowComponent,
    ItemFormCostRowComponent,
    ItemFormGrandRowComponent,
    ContentTreeComponent
  ],
  exports: [
    EstimateWbsItemRowComponent,
    EstimateWbsItemContainerComponent,
    EstimateClItemRowComponent,
    AddEstimateItemComponent,
    TakeoffItemsComponent,
    AttributeComponent,
    ItemFormItemRowComponent, ItemFormCostRowComponent, ItemFormGrandRowComponent,
    ContentTreeComponent
  ]
})
export class TwineSharedComponentsModule {
}
