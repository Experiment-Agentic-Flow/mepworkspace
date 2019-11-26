import { Customer } from './../../../../meplicense/src/lib/models/customer-model';
import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { CustomerFacade } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class RegionSelectionService implements CanActivate {
  currentCustomer$ = this.customerFacade.selectedCustomer$;

  constructor(private customerFacade: CustomerFacade, private router: Router) {
    this.customerFacade.selectedCustomer$
      .pipe(
        take(1),
        map((customer: Customer) => {
          //customer is undefined after the user logs in. Load Customer action is dispatched, but the customer details are not loaded yet
          //it works fine if the users is logged and the user goes to /region
          //how we should take the "accountId" of the logged in customer in order to check in the service if a region was saved already?
          if (customer && customer.accountId) {
            this.customerFacade.loadCustomerRegion(customer.accountId);
          }
        })
      )
      .subscribe();
  }

  canActivate(): Observable<boolean> {
    return this.customerFacade.region$.pipe(
      map(region => {
        if (region && region.length > 0) {
          this.router.navigate(['']);
        } else {
          return true;
        }
        return false;
      })
    );
  }
}
