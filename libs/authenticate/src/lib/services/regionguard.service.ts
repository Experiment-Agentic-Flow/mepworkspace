import { distinctUntilChanged, distinct, tap, distinctUntilKeyChanged } from 'rxjs/operators';
import { switchMap } from 'rxjs/operators';
import { Customer } from '../../../../meplicense/src/lib/models/customer-model';
import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { CustomerFacade } from '@hcworkspace/persist';
import { Observable, of, combineLatest } from 'rxjs';
import { map, take, filter } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class RegionGuardService implements CanActivate {
  currentCustomer$ = this.customerFacade.selectedCustomer$;
  constructor(private customerFacade: CustomerFacade, private router: Router) {    
  }
  canActivate(): Observable<boolean> {
    return combineLatest(this.customerFacade.selectedCustomer$,this.customerFacade.region$).pipe(

      filter(([customer,_]) => customer != null && customer.accountId != null),
      // distinctUntilChanged((x, y) => {
      //   console.log(x);
      //   console.log(y);
      //   return (x.accountId === y.accountId);
      // }),
      // tap(customer => {
      //   console.log(customer.accountId);
      // }),
      //distinct(customer => customer.accountId),     
      // distinctUntilKeyChanged("accountId"),
      switchMap(([customer, region]) => {
        if(this.router.getCurrentNavigation()){
          console.log(this.router.getCurrentNavigation());
          console.log(this.router.getCurrentNavigation().finalUrl);
          console.log(this.router.url);          
        }
        if (region !== undefined && region.length > 0) {
          return of(true)
        } else {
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
        }
      })
    );
  }
}
