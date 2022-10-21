import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { KeyQuantityTypeService } from "./services/keyquantitytype.service";

@NgModule({
  imports: [CommonModule],
  providers: [
    KeyQuantityTypeService
  ]
})
export class SharedCostTypesDataAccessModule {}
