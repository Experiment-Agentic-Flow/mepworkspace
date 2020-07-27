import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { PickListViewModel } from '@hcworkspace/data-models/estimate-models';
import { PicklistService } from '@hcworkspace/hcui/picklist/data-access';

@Injectable({
  providedIn: 'root'
})
export class AllpicklistsResolveService implements Resolve<PickListViewModel[]> { 

  constructor(private picklistService: PicklistService) { }

  resolve() {
    return this.picklistService.getSeedPicklists();
  }
}
