import { Injectable } from '@angular/core';
import { UrlTree, CanActivate } from '@angular/router';
import { Observable, of } from 'rxjs';
import { CustomerFacade, LicenseFacade, AuthFacade } from '@hcworkspace/persist';
import { filter, switchMap, withLatestFrom } from 'rxjs/operators';
import { watch } from 'rxjs-watcher';

@Injectable({
  providedIn: 'root'
})

export class MepEmsLicenseGuard implements CanActivate {

  constructor(private customerService: CustomerFacade, private licenseService: LicenseFacade, private authService: AuthFacade) {  }

  waitForSession(): Observable<boolean> {
    return this.authService.sessionAcquired$.pipe(
      filter(acq => acq),
      switchMap(  () => {
        return of(true);
      })
    )
  }

  waitForCheckout(): Observable<boolean> {
    return this.licenseService.licenseCheckedOut$.pipe(
      watch('wait for license checkout', 60),
      filter(checkedOut => checkedOut),
      switchMap(() => {
        this.authService.getSession();
       return this.waitForSession();
      })
    )
  }

  waitForValidation(): Observable<boolean> {
    return this.licenseService.validationComplete$.pipe(
      filter(complete => complete),
      withLatestFrom(this.licenseService.licenseValid$, this.customerService.customer$),
      watch('license validation', 60),
      switchMap( ([complete, valid, customer]) => {
        if (valid) {
          return this.waitForSession();
        }
        else {
          this.licenseService.checkout(customer.sku);
          return this.waitForCheckout();
        }
      } )
    )
  }

  waitForCustomerClaim(): Observable<boolean> {
    return this.licenseService.customerClaimAcquired$.pipe(
      watch('wait for customer claim', 60),
      filter( acquired => acquired  ),
      switchMap( () => {
        this.licenseService.validate();
        return this.waitForValidation();
      } )
    )
  }

  canActivate(): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean | UrlTree> {
    return this.waitForCustomerClaim();
  }

}
