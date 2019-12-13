import { switchMap } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { CustomerFacade } from '@hcworkspace/persist';
import { Observable, of, combineLatest } from 'rxjs';
import { map, take, filter } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class RegionGuardService implements CanActivate {
  constructor(private customerFacade: CustomerFacade, private router: Router) {}

  canActivate(): Observable<boolean> {
    return combineLatest(
      this.customerFacade.selectedCustomer$,
      this.customerFacade.region$,
      this.customerFacade.isCustomerSettingsPending$
    ).pipe(
      filter(([customer, _]) => customer != null && customer.accountId != null),
      switchMap(([customer, region, isCustomerSettingsPending]) => {        
        if (region && region.length > 0) {
          return of(true);
        } else {       
          if (!isCustomerSettingsPending) {
            this.customerFacade.loadCustomerSettings(customer.accountId);
          }
          return this.customerFacade.region$.pipe(
            filter(region => region != null),
            map(region => {
              if (region && region.length > 0) {
                return true;
              }
              this.router.navigate(['region']);
              return false;
            })
          );
        }
      })
    );
  }
}
