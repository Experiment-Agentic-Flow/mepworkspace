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

  constructor(private licenseApi: TeklaLicenseApi, private router: Router) { }

  waitforCustomersToLoad(): Observable<boolean> {
    return this.licenseApi.customerLoaded$.pipe(
      filter(loaded => loaded),
      take(1)
    )
  }

  validateCustomer(): Observable<boolean> {
    return this.licenseApi.customer$.pipe(
      withLatestFrom(this.licenseApi.customerSelected$, this.licenseApi.selectedCustomer$, this.licenseApi.customerClaimAcquired$),
      watch("validate customer", 60),
      switchMap(([customer, selected, selectedCustomer, claimAcquired]) => {
        if (claimAcquired) {
          return of(true)
        }
        if (selected) {
          // pre-existing condition
          this.licenseApi.selectCurrentCustomer(selectedCustomer);
          return of(true)
        }
        if (customer && !selected) {
          this.licenseApi.selectCustomer(customer);
          return of(true)
        }
        else {
          return of(false)
        }
      })
    )
  }

  buildTree(url): Observable<UrlTree> {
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
          return this.buildTree('error');
        }
      }),
    )
  }

  canActivate(): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean | UrlTree> {

    return this.licenseApi.validAuthentication$.pipe(
      watch('customer guard - authentication check', 60),
      switchMap((valid) => {
        if (valid) {
          return this.licenseApi.customerLoaded$.pipe(
            watch('customers loaded', 60),
            switchMap(loaded => {
              if (loaded) {
                return this.isValid();
              }
              else {
                this.licenseApi.customerLoadAll();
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
