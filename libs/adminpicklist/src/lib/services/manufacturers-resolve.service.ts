import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { ManufacturerViewModel } from '@hcworkspace/data-models/estimate-models';
import { PicklistService } from '@hcworkspace/hcui/picklist/data-access';

@Injectable({
  providedIn: 'root'
})
export class ManufacturersResolveService implements Resolve<ManufacturerViewModel[]> {

  constructor(private picklistService: PicklistService) { }

  resolve() {
    return this.picklistService.getManufacturers();
  }

}

