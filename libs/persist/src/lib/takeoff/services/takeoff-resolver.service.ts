import { Injectable } from '@angular/core';
import { PicklistsFacade } from '../../+state/picklist/picklists.facade';
import { Resolve, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs';
import { take } from 'rxjs/operators';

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
