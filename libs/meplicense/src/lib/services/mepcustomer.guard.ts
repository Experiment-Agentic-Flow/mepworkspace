import { Injectable } from '@angular/core';
import { UrlTree, CanActivate, Router } from '@angular/router';
import { Observable, of } from 'rxjs';
import { filter, take, switchMap, withLatestFrom } from 'rxjs/operators';
import { watch } from "rxjs-watcher";
import { MepLicenseApi } from './../publicapi/MepLicenseApi';

@Injectable({
  providedIn: 'root'
})
export class MepcustomerGuard implements CanActivate {

  constructor(private appApi: MepLicenseApi, private router: Router) { }

  waitforCustomersToLoad(): Observable<boolean> {
    return this.appApi.loaded$.pipe(
      filter(loaded => loaded),
      take(1)
    )
  }

  validateCustomer(): Observable<boolean> {
    return this.appApi.customerCount$.pipe(
      withLatestFrom(this.appApi.customer$, this.appApi.allCustomer$, this.appApi.customerSelected$, this.appApi.selectedCustomer$, this.appApi.customerClaimAcquired$),
      watch("validate customer", 60),
      switchMap(([count, customer, customers, selected, selectedCustomer, claimAcquired]) => {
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
          if (count === 1) {
            this.appApi.selectCustomer(customers[0]);
            return of(true)
          }
          else {
            return of(false)
          }
        }
      })
    )
  }

  // used to direct the user to the customer component when multiple customers to choose from
  buildTree(url): Observable<UrlTree> {
    // const url = 'customers';
    // redirect to the customer component
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  isValid(): Observable<boolean | UrlTree> {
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
    return this.appApi.validAuthentication$.pipe(
      watch('customer guard - authentication check', 60),
      switchMap((valid) => {
        if (valid) {
          return this.appApi.loaded$.pipe(
            watch('customers loaded', 60),
            switchMap(loaded => {
              if (loaded) {
                return this.isValid();
              }
              else {
                this.appApi.loadCustomerList();
                return this.waitforCustomersToLoad().pipe(
                  switchMap(() => this.isValid())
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
