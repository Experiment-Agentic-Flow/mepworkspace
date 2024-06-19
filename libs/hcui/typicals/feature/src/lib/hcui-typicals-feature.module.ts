import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ManageTypicalsComponent } from './manage-typicals/manage-typicals.component';
import { TypicalsWorkBreakdownQuantityComponent } from './work-breakdown-quantity/work-breakdown-quantity.component';

@NgModule({
  imports: [
    CommonModule,
    ManageTypicalsComponent,
    TypicalsWorkBreakdownQuantityComponent
  ],
  declarations: [],
  exports: [ManageTypicalsComponent, TypicalsWorkBreakdownQuantityComponent]
})
export class HcuiTypicalsFeatureModule {}
