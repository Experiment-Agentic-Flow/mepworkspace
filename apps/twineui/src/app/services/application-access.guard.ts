import { Injectable } from '@angular/core';
import { UrlTree, CanActivate, Router } from '@angular/router';
import { Observable, of, Subject, combineLatest } from 'rxjs';
import { Store } from '@ngrx/store';
import { filter, switchMap, withLatestFrom, takeUntil } from 'rxjs/operators';
import { watch } from 'rxjs-watcher';
import { AuthState } from '@hcworkspace/data-models/estimate-models';
import { MepFeatureService } from '@hcworkspace/mepfeature';
import { TeklaLicenseApi } from '@hcworkspace/teklalicense';
import { FeatureFacade } from 'libs/twine-persist/src/lib/+state/feature/feature.facade';

@Injectable({
  providedIn: 'root'
})

export class ApplicationAccessGuard implements CanActivate {
  constructor(private router: Router, private featureFacade: FeatureFacade) {
  }

  isAllowedToUse(): Observable<boolean> {
    return combineLatest([this.featureFacade.featureFlagData$, this.featureFacade.featureFlagsAcquired$]).pipe(
      watch('session acquired for fetch feature flags', 60),
      filter(([featureData, dataLoaded]) => dataLoaded && featureData != null),
      switchMap(([featureData, dataLoaded]) => {
        if (featureData["Twine_Estimate"] || featureData["Twine_CostLib"]) {
          return of(true);
        } else {
          this.router.navigate(['AccessForbidden']);
        }
      })
    );
  }

  canActivate(): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean | UrlTree> {
    console.log("check ApplicationAccessGuard");
    return this.isAllowedToUse();
  }
}
