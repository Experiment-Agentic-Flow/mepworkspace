import { distinctUntilChanged, distinct, tap, distinctUntilKeyChanged } from 'rxjs/operators';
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
  }
  canActivate(): Observable<boolean> {
    return this.customerFacade.selectedCustomer$.pipe(
      filter(customer => customer != null && customer.accountId != null),
      tap(customer => {
        console.log(customer.accountId);
      }),
      //distinct(customer => customer.accountId),     
      // distinctUntilKeyChanged("accountId"),
      distinctUntilKeyChanged("accountId", (x:string, y:string) => {
        console.log(x);
        console.log(y);
        return x == y;
      }),
      switchMap((customer: Customer) => {
        if(this.router.getCurrentNavigation()){
          console.log(this.router.getCurrentNavigation());
          console.log(this.router.getCurrentNavigation().finalUrl);
          console.log(this.router.url);          
        }
        console.log("Load settings!");    
        this.customerFacade.loadCustomerSettings(customer.accountId);
        return this.customerFacade.region$.pipe(
          filter(region => region !== undefined),
          map(region => {
            if (region && region.length > 0) {
              return true;
            }
            this.router.navigate(['region']);
            return false;
          })
        );
      })
    );
  }
}
