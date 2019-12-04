import { switchMap } from 'rxjs/operators';
import { Customer } from '../../../../meplicense/src/lib/models/customer-model';
import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { CustomerFacade } from '@hcworkspace/persist';
import { Observable, of } from 'rxjs';
import { map, take, filter } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class RegionGuardService implements CanActivate {
  currentCustomer$ = this.customerFacade.selectedCustomer$;
  constructor(private customerFacade: CustomerFacade, private router: Router) {
    console.log(router.getCurrentNavigation().finalUrl.toString());
  }

  canActivate(): Observable<boolean> {
    return this.customerFacade.selectedCustomer$.pipe(
      take(1),
      filter(customer => customer != null && customer.accountId != null),
      switchMap((customer: Customer) => {
        if (customer.accountId && customer.accountId.length > 0) { //todo
          console.log('region guard call');
          this.customerFacade.loadCustomerSettings(customer.accountId);
          return this.customerFacade.region$.pipe(
            filter(region => {
              console.log(region);
              return region != null;
            }),
            map(region => {
              if (region && region.length > 0) {
                return true;
              }
              this.router.navigate(['region']);
              return false;
            })
          );         
        } else {
          return of(false);
        }
      })
    );
  }
}
