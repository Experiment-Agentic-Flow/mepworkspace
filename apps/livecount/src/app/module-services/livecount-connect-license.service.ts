import { Injectable } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { LicenseType } from '@hcworkspace/shared/platform/mep-license/model';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { Observable, firstValueFrom, from, of } from 'rxjs';
import { catchError, filter, map, switchMap, take } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Injectable({ providedIn: 'root' })
export class LivecountConnectLicenseService {
  private hasNamedLicense$ = this.licenseFacade.license$.pipe(
    map((license) => {
      const NAMED_FEATURES = environment.licenseFeatures
        .filter((feature) => feature.licenseType === LicenseType.EmsNamed)
        .map((feature) => feature.coreFeature);

      return NAMED_FEATURES.some((feature) => {
        return license?.features.includes(feature);
      });
    })
  );

  private hasValidPooledLicense$ = this.licenseFacade.license$.pipe(
    map((license) => {
      // should only verify for FEA-MEP-ANYW-CORE-POOL license because Classic v15 or
      // Accubid Enterprise users do not have access to Projects Feature
      const VALID_POOLED_FEATURES = ['FEA-MEP-ANYW-CORE-POOL'];

      return VALID_POOLED_FEATURES.some((feature) => {
        return license?.features.includes(feature);
      });
    })
  );

  enableTrimbleConnectProjects$ = this.featureFlagsApi.featureFlagData$.pipe(
    switchMap((data) => {
      if (data.LC_TrimbleConnectProjects_OptOut) {
        return of(false);
      }

      return this.hasNamedLicense$.pipe(
        switchMap((hasNamedLicense) => {
          if (hasNamedLicense) {
            return this.hasConnectLicense();
          }

          return this.hasValidPooledLicense$.pipe(
            switchMap((hasValidPooledLicense) => {
              if (!hasValidPooledLicense) {
                return of(false);
              }

              return this.hasConnectLicense();
            })
          );
        })
      );
    })
  );
  private _hasConnectLicense: boolean;
  private _hasConnectLicensePromise: Promise<boolean>;

  constructor(
    private licenseFacade: LicenseFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private projectsFacade: ProjectsFacade,
    private featureFlagsApi: FeatureFlagsApi,
  ) {}

  private hasConnectLicense(): Observable<boolean> {
    if (typeof this._hasConnectLicense === 'boolean') {
      // this is to support where enableTrimbleConnectProjects$ is used in withLatestFrom which expects the value to be emitted immediately
      return of(this._hasConnectLicense);
    }

    if (this._hasConnectLicensePromise) {
      return from(this._hasConnectLicensePromise);
    }

    const hasConnectLicense$ = this.mepAuthenticateFacade.validAuthentication$.pipe(
      filter((valid) => valid),
      switchMap(() =>
        this.projectsFacade.getConnectLicenses().pipe(
          catchError((err) => {
            console.error('Failed to get connect licenses.', err);
            return of([]);
          }),
          map((connectLicenses) => {
            const UNLIMITED_CONNECT_PROJECTS_ACCESS_NUMBER = 99999;
            // Check if the user has at least a connect license with at least one customer (not necessarily the selected customer)
            this._hasConnectLicense = connectLicenses.some((connectLicense) => {
              return connectLicense.maxProjects >= UNLIMITED_CONNECT_PROJECTS_ACCESS_NUMBER;
            });
            return this._hasConnectLicense;
          })
        )
      ),
      take(1)
    );

    this._hasConnectLicensePromise = firstValueFrom(hasConnectLicense$);
    return from(this._hasConnectLicensePromise);
  }
}
