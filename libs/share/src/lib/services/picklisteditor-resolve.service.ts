import { ActivatedRouteSnapshot } from '@angular/router';
import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { PicklistService, SystemViewModel } from '@hcworkspace/hcui/picklist/data-access';

@Injectable({
  providedIn: 'root'
})
export class SystemsResolverService implements Resolve<SystemViewModel[]> {

  constructor(private picklistService: PicklistService) { }

  resolve(route: ActivatedRouteSnapshot) {
    const context = route.data['context'];
    return this.picklistService.getSystems(context);
  }
}
