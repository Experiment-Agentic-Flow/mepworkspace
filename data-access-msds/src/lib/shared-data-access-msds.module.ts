import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Entity } from './models/entity';
import { FilterItem } from './models/filter-item';
import { Manufacturer } from './models/manufacturer';
import { ProductLine } from './models/productline';
import { DataAccessMsdsService } from './service/data-access-msds.service';

@NgModule({
  imports: [CommonModule],
  exports: [
    Entity,
    FilterItem,
    Manufacturer,
    ProductLine,
    DataAccessMsdsService
  ]
})
export class SharedDataAccessMsdsModule {}
