import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ManageTypicalsComponent } from './containers/manage-typicals/manage-typicals.component';

@NgModule({
  imports: [
    CommonModule,
  ],
  declarations: [
    ManageTypicalsComponent,
  ],
  exports: [
    ManageTypicalsComponent,
  ],
})
export class HcuiTypicalsFeatureModule {}
