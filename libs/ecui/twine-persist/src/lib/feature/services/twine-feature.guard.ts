import { Injectable } from '@angular/core';
import { UrlTree, CanActivate, Router } from '@angular/router';
import { Observable, of } from 'rxjs';
import { Store } from '@ngrx/store';
import { filter, switchMap, withLatestFrom } from 'rxjs/operators';
import { watch } from 'rxjs-watcher';
import { MepFeatureService } from '@hcworkspace/ecui/mepfeature';
import { LicenseApi } from '@hcworkspace/ecui/meplicense';
import { AuthState } from '../../models/authstate.model';

@Injectable({
  providedIn: 'root'
})

export class TwineFeatureGuard implements CanActivate {

  constructor(private mepFeatureAPI: MepFeatureService, private router: Router, private store: Store<{ auth: AuthState }>, private licenseApi: LicenseApi) {
  }

  waitForFlags(): Observable<boolean> {
    return this.licenseApi.activationComplete$.pipe(
      filter(complete => complete),
      withLatestFrom(this.licenseApi.licenseActive$),
      watch('license activation', 60),
      switchMap(([complete, active]) => {
        if (!active) {
          this.router.navigate(['login']);
          return of(false);
        }
        else if(!this.mepFeatureAPI.fetchingFlag){
          this.mepFeatureAPI.fetchFeatureFlags();
        }
        this.mepFeatureAPI.featureFlagsAcquired$.pipe(
          watch('wait for flags', 60),
          filter(acq => acq)
        );
        return of(true)
      })
    )
  }

  canActivate(): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean | UrlTree> {
    return this.waitForFlags();
  }
}
