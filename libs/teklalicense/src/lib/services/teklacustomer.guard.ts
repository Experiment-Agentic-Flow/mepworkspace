import { Injectable } from '@angular/core';
import { UrlTree, CanActivate, Router } from '@angular/router';
import { Observable, of } from 'rxjs';
import { filter, take, switchMap, withLatestFrom } from 'rxjs/operators';
import { watch } from "rxjs-watcher";
import { TeklaLicenseApi } from './../publicapi/TeklaLicenseApi';

@Injectable({
  providedIn: 'root'
})
export class TeklaCustomerGuard implements CanActivate {

  constructor(private appApi: TeklaLicenseApi, private router: Router ) {  }

  waitforCustomersToLoad() : Observable<boolean> {
    return this.appApi.loaded$.pipe(
      filter(loaded => loaded),
      take(1)
    )
  }

  validateCustomer() : Observable< boolean> {
    return this.appApi.customer$.pipe(
      withLatestFrom(this.appApi.customerSelected$, this.appApi.selectedCustomer$, this.appApi.customerClaimAcquired$),
      watch("validate customer", 60),
      switchMap( ([customer, selected, selectedCustomer, claimAcquired] )=> {
        if (claimAcquired) {
          return of(true)
        }
        if (selected) {
          // pre-existing condition
          this.appApi.selectCurrentCustomer(selectedCustomer);
          return of(true)
        }
        if (customer && !selected) {
          this.appApi.selectCustomer(customer);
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
          return this.buildTree('error');
        }
      }),
    )
  }

  canActivate(): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean | UrlTree> {

    return this.appApi.validAuthentication$.pipe(
      watch('customer guard - authentication check', 60),
      switchMap( (valid) => {
        if (valid) {
          return this.appApi.loaded$.pipe(
            watch('customers loaded', 60),
            switchMap(loaded => {
              if (loaded ) {
                return this.isValid();
              }
              else {
                this.appApi.loadAll();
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
