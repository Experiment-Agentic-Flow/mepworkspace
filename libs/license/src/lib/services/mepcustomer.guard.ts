import { Injectable } from '@angular/core';
import { UrlTree, CanActivate, Router } from '@angular/router';
import { Observable, of } from 'rxjs';
import { CustomerFacade } from '@hcworkspace/persist';
import { filter, take, switchMap, withLatestFrom, combineLatest } from 'rxjs/operators';
import { watch } from "rxjs-watcher";
import { AuthFacade } from '@hcworkspace/persist';

@Injectable({
  providedIn: 'root'
})
export class MepcustomerGuard implements CanActivate {

  constructor(private authFacade: AuthFacade, private customerService: CustomerFacade, private router: Router ) {  }

  waitforCustomersToLoad() : Observable<boolean> {
    return this.customerService.loaded$.pipe(
      filter(loaded => loaded),
      take(1)
    )
  }

  validateCustomer() : Observable< boolean> {
    return this.customerService.customerCount$.pipe(
      withLatestFrom(this.customerService.customer$, this.customerService.allCustomer$, this.customerService.customerSelected$, this.customerService.selectedCustomer$),
      watch("validate customer", 60),
      switchMap( ([count, customer, customers, selected, selectedCustomer] )=> {
        if (selected) {
          // pre-existing condition
          this.customerService.selectCurrentCustomer(selectedCustomer);
          return of(true)
        }
        if (customer && !selected) {
          this.customerService.selectCustomer(customer);
          return of(true)
        }
        else
        if (count === 1) {
          this.customerService.selectCustomer(customers[0]);
          return of(true)
        }
        else {
          return of (false)
        }
      })
    )
  }

  // used to direct the user to the customer component when multiple customers to choose from
  buildTree(url) : Observable<UrlTree> {
   // const url = 'customers';
    // redirect to the customer component
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  isValid() : Observable< boolean | UrlTree> {
    return this.validateCustomer().pipe(
      switchMap(valid => {
        if (valid) {
          return of(valid);
        }
        else {
          return this.buildTree('customers');
        }
      }),
    )
  }

  canActivate(): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean | UrlTree> {

    return this.authFacade.validAuthentication$.pipe(
      watch('authentication check', 60),
      switchMap( (valid) => {
        if (valid) {
          return this.customerService.loaded$.pipe(
            watch('customers loaded', 60),
            switchMap(loaded => {
              if (loaded ) {
                return this.isValid();
              }
              else {
                this.customerService.loadAll();
                return this.waitforCustomersToLoad().pipe(
                  switchMap( () => this.isValid() )
                )
              }
            })
          )
        }
        else {
          return this.buildTree('login');
        }
      })
    )


  }
}
