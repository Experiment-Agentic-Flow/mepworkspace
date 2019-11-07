import { Injectable } from '@angular/core';
import { UrlTree, CanActivate, Router } from '@angular/router';
import { Observable, of } from 'rxjs';
import { filter, switchMap, withLatestFrom } from 'rxjs/operators';
import { watch } from 'rxjs-watcher';
import { MepFeatureApi } from './../../lib/publicapi/MepFeatureApi'

@Injectable({
  providedIn: 'root'
})

export class MepFeatureGuard implements CanActivate {

  constructor(private appApi: MepFeatureApi, private router: Router) {  
  }

  waitForFlags() : Observable<boolean> {
    return this.appApi.featureFlagsAcquired$.pipe(
      watch('wait for flags', 60),
      filter(acq => acq)
    )
  }

  waitForSession(): Observable<boolean> {
    return this.appApi.sessionAcquired$.pipe(
      watch('session acquired for fetch feature flags', 60),
      filter(acq => acq),
      switchMap(  () => {
        this.appApi.fetchFeatureFlags();
        return this.waitForFlags();
      })
    )
  }


  canActivate(): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean | UrlTree> {
    return this.waitForSession();
  }

}
