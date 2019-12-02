import { Customer } from '../../../../meplicense/src/lib/models/customer-model';
import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { CustomerFacade } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class RegionGuardService implements CanActivate {
  currentCustomer$ = this.customerFacade.selectedCustomer$;

  constructor(private customerFacade: CustomerFacade, private router: Router) {
    this.customerFacade.selectedCustomer$
      .pipe(
        take(1),
        map((customer: Customer) => {
          if (customer && customer.accountId) {
            this.customerFacade.loadCustomerSettings(customer.accountId);
          }
        })
      )
      .subscribe();
  }

  canActivate(): Observable<boolean> {
    return this.customerFacade.region$.pipe(
      map(region => {
        if (region && region.length > 0) {
          return true;
        }
        this.router.navigate(['region']);
        return false;
      })
    );
  }
}
