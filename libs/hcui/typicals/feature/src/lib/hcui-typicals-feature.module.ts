import { TypicalItemsComponent } from './typical-items/typical-items.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ManageTypicalsComponent } from './manage-typicals/manage-typicals.component';
import { TypicalsWorkBreakdownQuantityComponent } from './work-breakdown-quantity/work-breakdown-quantity.component';
import { SharedUserInterfaceAutoSelectModule } from '@hcworkspace/shared/user-interface/auto-select';

@NgModule({
  imports: [
    CommonModule,
    ManageTypicalsComponent,
    TypicalsWorkBreakdownQuantityComponent,
    TypicalItemsComponent,
    SharedUserInterfaceAutoSelectModule,
  ],
  declarations: [],
  exports: [ManageTypicalsComponent, TypicalsWorkBreakdownQuantityComponent, TypicalItemsComponent],
})
export class HcuiTypicalsFeatureModule {}
