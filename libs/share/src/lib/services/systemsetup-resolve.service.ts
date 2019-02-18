import { ActivatedRouteSnapshot, Resolve } from '@angular/router';
import { Injectable } from '@angular/core';
import { SystemSetupViewModel, ItemService } from '@hcworkspace/persist';
 

@Injectable({
  providedIn: 'root'
})
export class SystemsetupResolveService implements Resolve<SystemSetupViewModel[]> {

  constructor(private itemsService: ItemService) { }

  resolve(route: ActivatedRouteSnapshot) {
    //const context = route.data['context'];
    return this.itemsService.getEstimateSystemSetup();
  }

}
