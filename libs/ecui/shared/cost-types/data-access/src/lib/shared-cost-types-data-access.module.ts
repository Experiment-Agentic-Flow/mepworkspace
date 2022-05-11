import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CosttypeService } from './services/costtypes.service';

@NgModule({
  imports: [CommonModule],
  providers: [
    CosttypeService
  ]
})
export class SharedCostTypesDataAccessModule {}
