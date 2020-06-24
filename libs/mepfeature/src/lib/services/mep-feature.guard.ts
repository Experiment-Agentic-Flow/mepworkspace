import { combineLatest, of } from 'rxjs';
import { Injectable } from '@angular/core';
import { UrlTree, CanActivate, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { filter, switchMap, tap } from 'rxjs/operators';
import { watch } from 'rxjs-watcher';
import { MepFeatureApi } from './../../lib/publicapi/MepFeatureApi';
import { MepFeatureService } from './rest-feature.service';

@Injectable({
  providedIn: 'root'
})
export class MepFeatureGuard implements CanActivate {
  constructor(private appApi: MepFeatureApi, private mepFeatureAPI: MepFeatureService, private router: Router) {}

  waitForFlags(): Observable<boolean> {
    return this.mepFeatureAPI.featureFlagsAcquired$.pipe(
      watch('wait for flags', 60),
      filter(acq => acq)
    );
  }

  waitForSessionLicenseAndRegion(): Observable<boolean> {
    // wait for session and region
    return combineLatest([this.appApi.sessionAcquired$, this.appApi.region$, this.appApi.licenseCheckedOut$]).pipe(
      watch('session acquired for fetch feature flags', 60),
      filter(([sessionAcquired, region, licenseCheckedOut]) => sessionAcquired && licenseCheckedOut && region != null ),
      switchMap(([, region]) => {

        //if region is set, fetch feature flags based on region
        if (region && region.length > 0) {
          this.mepFeatureAPI.fetchFeatureFlagsByGroup(region);
          return this.waitForFlags();
        }
        //if region is not set, redirect to the region screen
        this.router.navigate(['region']);
        return of(false);
      })
    );
  }

  canActivate(): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean | UrlTree> {
    return this.waitForSessionLicenseAndRegion();
  }
}
