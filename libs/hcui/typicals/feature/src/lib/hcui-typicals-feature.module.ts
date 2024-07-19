import { TypicalItemsComponent } from './typical-items/typical-items.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ManageTypicalsComponent } from './manage-typicals/manage-typicals.component';
import { TypicalsWorkBreakdownQuantityComponent } from './work-breakdown-quantity/work-breakdown-quantity.component';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { CountLengthCellTemplateComponent } from './typical-items-grid/templates/count-length-cell-template/count-length-cell-template.component';

@NgModule({
  imports: [
    CommonModule,
    ManageTypicalsComponent,
    TypicalsWorkBreakdownQuantityComponent,
    TypicalItemsComponent,
    SharedUserInterfaceMepGridModule
  ],
  declarations: [
    CountLengthCellTemplateComponent
  ],
  exports: [ManageTypicalsComponent, TypicalsWorkBreakdownQuantityComponent, TypicalItemsComponent]
})
export class HcuiTypicalsFeatureModule {}
