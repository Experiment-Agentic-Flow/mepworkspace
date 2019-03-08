import { Injectable } from '@angular/core';
import { PicklistsFacade } from '@hcworkspace/persist';
import { Resolve } from '@angular/router';
import { take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class PicklistsetupestimateResolveService implements Resolve<any> {
 
  constructor(private picklistfacade: PicklistsFacade) { }

  resolve() {

    this.picklistfacade.loadPicklistsForTenant();
    return this.picklistfacade.loadedPicklistsForTenant$.pipe(take(1)); //our resolver here is holding off the rendering of the systemupdate component unitl this is loaded

  }
}
