import { Injectable } from '@angular/core';

import { Resolve, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs';
import { take } from 'rxjs/operators';
import { PicklistsFacade } from '../../../../persist/src/lib/+state/picklist/picklists.facade';

@Injectable({
  providedIn: 'root'
})

export class TakeoffResolverService implements Resolve<boolean> {

  constructor(private picklistFacade: PicklistsFacade) { }

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean | Observable<boolean> | Promise<boolean> {
    this.picklistFacade.loadFlatSystems();

    return this.picklistFacade.loadedFlatSystems$.pipe( take(1) );
  }
}
