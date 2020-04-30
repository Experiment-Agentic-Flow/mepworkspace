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

  isCustomerValid(): Observable<boolean | UrlTree> {
    return this.licenseApi.customer$.pipe(
      withLatestFrom(this.licenseApi.customerError$),
      watch('wait for load', 60),
      switchMap(([customer, customerError]) => {
        if (customer) {
          return of(true);
        }
        else if (customerError) {
          this.router.navigate(['/error']);
          return of(false);
        }
      })
    )
  }

  buildTree(url): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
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
                return this.isCustomerValid();
              }
              else {
                this.licenseApi.customerLoadAll();
                return this.waitforCustomersToLoad().pipe(
                  switchMap(() => this.isCustomerValid()
                  )
                )
              }
            })
          )
        }
        else {
          this.router.navigate(['/login']);
          return of(false);
        }
      })
    )
  }
}
