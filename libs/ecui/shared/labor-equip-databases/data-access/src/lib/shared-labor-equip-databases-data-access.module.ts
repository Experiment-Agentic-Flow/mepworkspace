import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LabEqDbService } from './services/labeqdbs.service';

@NgModule({
  imports: [CommonModule],
  providers: [
    LabEqDbService
  ]
})
export class SharedLabEqDbDataAccessModule {}
