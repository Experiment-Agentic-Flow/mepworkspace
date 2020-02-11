import { Injectable } from '@angular/core';
import { UrlTree, CanActivate } from '@angular/router';
import { Observable } from 'rxjs';
import { filter, switchMap } from 'rxjs/operators';
import { watch } from 'rxjs-watcher';
import { MepFeatureApi } from './../../lib/publicapi/MepFeatureApi'
import { MepFeatureService } from './rest-feature.service';

@Injectable({
  providedIn: 'root'
})

export class MepFeatureGuard implements CanActivate {

  constructor(private appApi: MepFeatureApi, private mepFeatureAPI: MepFeatureService) {  
  }

  waitForFlags() : Observable<boolean> {
    return this.mepFeatureAPI.featureFlagsAcquired$.pipe(
      watch('wait for flags', 60),
      filter(acq => acq)
    )
  }

  waitForSession(): Observable<boolean> {
    return this.appApi.sessionAcquired$.pipe(
      watch('session acquired for fetch feature flags', 60),
      filter(acq => acq),
      switchMap(  () => {
        this.mepFeatureAPI.fetchFeatureFlags();
        return this.waitForFlags();
      })
    )
  }

  canActivate(): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean | UrlTree> {
    return this.waitForSession();
  }

}
