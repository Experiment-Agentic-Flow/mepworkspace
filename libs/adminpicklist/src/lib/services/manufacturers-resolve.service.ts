import { ManufacturerViewModel, ItemService } from '@hcworkspace/persist';
import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class ManufacturersResolveService implements Resolve<ManufacturerViewModel[]> {

  constructor(private itemsService: ItemService) { }

  resolve() {
    return this.itemsService.getManufacturers();
  }

}

