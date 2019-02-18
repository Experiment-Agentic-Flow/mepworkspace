import { PicklistsFacade } from '@hcworkspace/persist';
import { Injectable } from '@angular/core';
import { Resolve, ActivatedRouteSnapshot } from '@angular/router';
import { take } from 'rxjs/operators';


@Injectable({
  providedIn: 'root'
})
export class SystemsetupestimateResolveService implements Resolve<any> {
  alive = true;

  constructor(private picklistfacade: PicklistsFacade) { }

  resolve() {

    this.picklistfacade.loadAll();
    return this.picklistfacade.loaded$.pipe(take(1)); //our resolver here is holding off the rendering of the systemhostlist component unitl this is loaded
  }
}