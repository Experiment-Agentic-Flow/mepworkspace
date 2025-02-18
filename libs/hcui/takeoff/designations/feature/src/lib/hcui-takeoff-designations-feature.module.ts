import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DesignationTakeoffSearchComponent } from './containers/designation-takeoff-search/designation-takeoff-search.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
  ],
  declarations: [
    DesignationTakeoffSearchComponent
  ],
  exports: [DesignationTakeoffSearchComponent],
})
export class HcuiTakeoffDesignationsFeatureModule {}
