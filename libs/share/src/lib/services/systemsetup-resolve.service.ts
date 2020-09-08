import { Injectable } from '@angular/core';
import { SystemSetupViewModel, PicklistService } from '@hcworkspace/hcui/picklist/data-access';
import { Resolve } from '@angular/router';
 
@Injectable({
  providedIn: 'root'
})
export class SystemsetupResolveService implements Resolve<SystemSetupViewModel[]> {

  constructor(private picklistService: PicklistService) { }

  resolve() {
    return this.picklistService.getEstimateSystemSetup();//our tenant NUD systems
  }

}
