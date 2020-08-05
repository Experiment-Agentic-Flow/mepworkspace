import { Injectable } from '@angular/core';
import { Resolve, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { Observable, of } from 'rxjs';
import { filter, take, switchMap, withLatestFrom } from 'rxjs/operators';
import { MepLicenseApi } from '../publicapi/MepLicenseApi';

@Injectable({
  providedIn: 'root'
})
export class CustomerResolverService implements Resolve<boolean> {
  constructor(private mepLicenseApi: MepLicenseApi, private router: Router) {}

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean | Observable<boolean> | Promise<boolean> {
    this.mepLicenseApi.loadAll();
    return this.mepLicenseApi.loaded$.pipe(
      filter(isCustomerListLoaded => isCustomerListLoaded === true),
      withLatestFrom(this.mepLicenseApi.customerCount$, this.mepLicenseApi.allCustomer$),
      take(1),
      switchMap(([isCustomerListLoaded, customerListLength, customerList]) => {
        if (customerListLength === 0) {
          //after a trial success we have to load customer list again
          this.mepLicenseApi.requestTrial(); //check that with debug
        }
        if (customerListLength === 1) {
          this.mepLicenseApi.selectCustomer(customerList[0]);
        }
        return of(isCustomerListLoaded);
      })
    );
  }
}
