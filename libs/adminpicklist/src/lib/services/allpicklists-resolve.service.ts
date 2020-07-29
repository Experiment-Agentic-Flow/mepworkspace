import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { PicklistService, PickList } from '@hcworkspace/hcui/picklist/data-access';

@Injectable({
  providedIn: 'root'
})
export class AllpicklistsResolveService implements Resolve<PickList[]> { 

  constructor(private picklistService: PicklistService) { }

  resolve() {
    return this.picklistService.getSeedPicklists();
  }
}
