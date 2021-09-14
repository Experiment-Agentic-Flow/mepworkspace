import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { PicklistService, ManufacturerViewModel } from '@hcworkspace/hcui/picklist/data-access';

@Injectable({
  providedIn: 'root'
})
export class ManufacturersResolveService implements Resolve<ManufacturerViewModel[]> {

  constructor(private picklistService: PicklistService) { }

  resolve() {
    return this.picklistService.getManufacturers();
  }

}

