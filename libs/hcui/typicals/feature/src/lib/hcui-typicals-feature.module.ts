import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ManageTypicalsComponent } from './manage-typicals/manage-typicals.component';
import { WorkBreakdownAndQuantityComponent } from './work-breakdown-and-quantity/work-breakdown-and-quantity.component';

@NgModule({
  imports: [
    CommonModule,
    ManageTypicalsComponent,
    WorkBreakdownAndQuantityComponent
  ],
  declarations: [],
  exports: [ManageTypicalsComponent, WorkBreakdownAndQuantityComponent]
})
export class HcuiTypicalsFeatureModule {}
