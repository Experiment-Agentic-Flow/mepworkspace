import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataAccessMsdsService } from './service/data-access-msds.service';

@NgModule({
  imports: [CommonModule],
  providers: [DataAccessMsdsService]
})
export class SharedDataAccessMsdsModule {}
