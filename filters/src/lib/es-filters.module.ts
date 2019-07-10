import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FiltersComponent } from './filters/filters.component';
import { DxSelectBoxModule } from 'devextreme-angular';

@NgModule({
  imports: [CommonModule, DxSelectBoxModule],
  declarations: [FiltersComponent],
  exports: [FiltersComponent]
})
export class EsFiltersModule {}
