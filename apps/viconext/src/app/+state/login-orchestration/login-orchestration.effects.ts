import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import {
  GetSession,
  MepAuthenticateActionTypes,
  MepAuthenticateFacade,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { tap, map, switchMap, catchError } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { LicenseActions, LicenseService } from '@hcworkspace/shared/platform/mep-license/data-access';
import { of } from 'rxjs';
import { LicenseType } from '@hcworkspace/shared/platform/mep-license/model';
import { MockService } from '../../services/mock.service';
import { RequestLoadUserSettings } from '@hcworkspace/shared/platform/user-settings-data-access';

@Injectable()
export class LoginOrchestrationEffects {
  constructor(
    private actions$: Actions,
    private httpClient: HttpClient,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private licenseService: LicenseService,
    private router: Router,
    private mockService: MockService
  ) {}

  setToken$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.SetToken),
      switchMap((_action) => {
        return of(LicenseActions.loadLicense({ customerId: '', licenseType: 1 }));
      })
    )
  );

  loadLicense$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadLicense),
      switchMap((action) => {
        const license: any = this.mockService.license();
        return this.licenseService.checkoutLicense(license, true).pipe(
          map((license) => {
            return LicenseActions.loadLicenseSuccess({ license: license });
          }),
          catchError((error) => {
            return of(LicenseActions.loadLicenseFailure(error));
          })
        );
      })
    )
  );

  getSession$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadLicenseSuccess),
      map(() => new GetSession())
    )
  );

  sessionAcquired$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(MepAuthenticateActionTypes.SessionAcquired),
        tap(() => {
          this.getFeatureFlagsAndRedirectTo();
        })
        // ,
        // map(() => new RequestLoadUserSettings())
      ),
    { dispatch: false }
  );

  private getFeatureFlagsAndRedirectTo() {
    this.httpClient.get<string[]>(environment.featureFlagURI + '/v3/flags/listavailable').subscribe((data) => {
      if (data === undefined || !data.includes(environment.VicoNext_Access)) {
        alert('Access Denied');
        this.mepAuthenticateFacade.logout();
      } else {
        return this.router.navigate(['graphical-takeoff']);
      }
    });
  }
}
