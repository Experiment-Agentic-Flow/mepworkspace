import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ManageTypicalsComponent } from './manage-typicals/manage-typicals.component';


@NgModule({
  imports: [
    CommonModule,
    ManageTypicalsComponent,
  ],
  declarations: [],
  exports: [ManageTypicalsComponent],
})
export class HcuiTypicalsFeatureModule {}
