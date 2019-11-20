import { Injectable } from '@angular/core';
import { CanActivate, UrlTree, Router } from '@angular/router';
import { CustomerFacade } from '@hcworkspace/persist';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})

export class RegionSelectionService implements CanActivate {
  constructor(private customerFacade: CustomerFacade, private router: Router) {
    this.customerFacade.loadCustomerRegion();
  }

  canActivate(): Observable<boolean> {
    let isRegionNeeded: boolean = false;

    return this.customerFacade.region$.pipe(
      map(region => {
        if (region) {
          this.router.navigate(['']);
        } else {
          isRegionNeeded = true;
        }
        return isRegionNeeded;
      })
    );
  }
}
