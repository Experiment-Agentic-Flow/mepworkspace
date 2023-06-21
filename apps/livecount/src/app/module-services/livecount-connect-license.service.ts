import { Injectable } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { LicenseType } from '@hcworkspace/shared/platform/mep-license/model';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { combineLatest, Observable, of } from 'rxjs';
import { map, switchMap, take } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class LivecountConnectLicenseService {
  private license$ = this.licenseFacade.license$;
  private usersConnectLicenses$ = this.projectsFacade.connectLicenses$;
  // enableTrimbleConnectProjects$ = this.licenseFacade.featureFlagData$.pipe(
  //   switchMap((data) => {
  //     if (!data.LC_TrimbleConnectProjects) {
  //       return of(false);
  //     }

  //     return this.hasPooledLicense().pipe(
  //       take(1),
  //       switchMap((hasPooledLicense) => {
  //         if (!hasPooledLicense) {
  //           return of(true);
  //         }

  //         return this.hasConnectLicense().pipe(take(1));
  //       })
  //     );

  //     // return combineLatest([this.hasPooledLicense(), this.hasConnectLicense()]).pipe(
  //     //   take(1),
  //     //   map(([hasPooledLicense, hasConnectLicense]) => {
  //     //     if (hasPooledLicense && !hasConnectLicense) {
  //     //       return false;
  //     //     }
  //     //     return true;
  //     //   })
  //     // );
  //     // return undefined;
  //   })
  // );
  enableTrimbleConnectProjects$ = this.licenseFacade.featureFlagData$.pipe(
    switchMap((data) => {
      if (!data.LC_TrimbleConnectProjects) {
        return of(false);
      }

      return combineLatest([this.hasPooledLicense(), this.hasConnectLicense()]).pipe(
        take(1),
        map(([hasPooledLicense, hasConnectLicense]) => {
          return !hasPooledLicense || hasConnectLicense;
        })
      );
    })
  );

  constructor(private licenseFacade: LicenseFacade, private projectsFacade: ProjectsFacade) {}

  private hasPooledLicense(): Observable<boolean> {
    let hasPooledLicense$: Observable<boolean>;
    let hasPooledLicense = false;
    const POOLED_FEATURES = environment.licenseFeatures
      .filter((feature) => feature.licenseType === LicenseType.EmsPooled)
      .map((feature) => feature.coreFeature);

    hasPooledLicense$ = this.license$.pipe(
      map((license) => {
        hasPooledLicense = POOLED_FEATURES.some((feature) => {
          return license.features.includes(feature);
        });
        return hasPooledLicense;
      })
    );

    return hasPooledLicense$;
  }

  private _hasConnectLicense: boolean;
  private hasConnectLicense(): Observable<boolean> {
    if (this._hasConnectLicense !== undefined) {
      return of(this._hasConnectLicense);
    }

    this.projectsFacade.getConnectLicenses();
    return this.usersConnectLicenses$.pipe(
      map((connectLicenses) => {
        const UNLIMITED_CONNECT_PROJECTS_ACCESS_NUMBER = 99999;

        // It is sufficient to verify if the user has a Connect license from a different customer
        this._hasConnectLicense = connectLicenses.some((connectLicense) => {
          return connectLicense.maxProjects === UNLIMITED_CONNECT_PROJECTS_ACCESS_NUMBER;
        });
        return this._hasConnectLicense;
      })
    );
  }
}
