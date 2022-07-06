import { Injectable } from '@angular/core';

import { Resolve, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { Observable, merge } from 'rxjs';
import { take, filter } from 'rxjs/operators';
import { PicklistsFacade } from '@hcworkspace/hcui/legacy/picklist/data-access';
import { StateService } from '@hcworkspace/hcui/legacy/takeoff/data-access';

@Injectable({
  providedIn: 'root',
})
export class TakeoffResolverService implements Resolve<boolean> {
  constructor(private picklistFacade: PicklistsFacade, private takeoffStateService: StateService) {}

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean | Observable<boolean> | Promise<boolean> {
    this.takeoffStateService.hideSystems$.pipe(take(1)).subscribe((hideSystems) => {
      if (!hideSystems) {
        this.picklistFacade.loadFlatSystems();
      }
    });

    const hideSystems$ = this.takeoffStateService.hideSystems$.pipe(filter((hideSystems) => hideSystems));

    return merge(hideSystems$, this.picklistFacade.loadedFlatSystems$).pipe(take(1));
  }
}
