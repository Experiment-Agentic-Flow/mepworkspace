import { Injectable } from '@angular/core';
import { UrlTree, CanActivate, Router } from '@angular/router';
import { Observable, of } from 'rxjs';
import { filter, switchMap, withLatestFrom } from 'rxjs/operators';
import { watch } from 'rxjs-watcher';
import { TeklaLicenseApi } from '../publicapi/TeklaLicenseApi';

@Injectable({
  providedIn: 'root'
})

export class TeklaLicenseGuard implements CanActivate {

  constructor(private licenseApi: TeklaLicenseApi, private router: Router) {
  }

  waitForSession(): Observable<boolean> {
    return this.licenseApi.sessionAcquired$.pipe(
      watch('licensed session', 60),
      filter(acq => acq)
    )
  }

  buildTree(): Observable<UrlTree> {
    const url = 'error';
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  waitForActivation(): Observable<boolean | UrlTree> {
    return this.licenseApi.activationComplete$.pipe(
      filter(complete => complete),
      withLatestFrom(this.licenseApi.licenseActive$, this.licenseApi.sessionAcquired$),
      watch('license activation', 60),
      switchMap(([complete, active, sessionAcq]) => {
        if (active && !sessionAcq) {
          this.licenseApi.getSession();
          return this.waitForSession();
        }
        else if (active && sessionAcq) {
          return of(true)
        }
        else {
          this.router.navigate(['/error']);
          return of(false);
        }
      })
    )
  }

  waitForLicenseActivation(): Observable<boolean | UrlTree> {
    return this.licenseApi.customerClaimAcquired$.pipe(
      watch('wait for license activation', 60),
      filter(acquired => acquired),
      withLatestFrom(this.licenseApi.licenseActive$),
      switchMap(([acquired, active]) => {
        if (active) {
          return this.waitForActivation();
        }
        if (acquired) {
          this.licenseApi.licenseActivation();
          return this.waitForActivation();
        }
        else {
          return of(false);
        }
      })
    )
  }

  canActivate(): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean | UrlTree> {
    return this.waitForLicenseActivation();
  }
}
