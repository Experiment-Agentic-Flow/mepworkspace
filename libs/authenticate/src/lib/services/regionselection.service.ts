import { Customer } from './../../../../meplicense/src/lib/models/customer-model';
import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { CustomerFacade } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class RegionSelectionService implements CanActivate {
  currentCustomer$ = this.customerFacade.selectedCustomer$;

  constructor(private customerFacade: CustomerFacade, private router: Router) {
    this.currentCustomer$.pipe(
      map((customer: Customer) => {
        this.customerFacade.loadCustomerRegion(customer.accountId);
      })
    );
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
