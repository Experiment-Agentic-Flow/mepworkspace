import { Injectable } from '@angular/core';
import { of } from 'rxjs';
import { map, catchError, switchMap } from 'rxjs/operators';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import * as McaaActions from './mcaa.actions';
import { McaaAuthService } from '../services/mcaa-auth.service';
import { CookieService } from 'ngx-cookie-service';
import { McaaAuthDetails } from '@hcworkspace/hcui/mcaa/models';
import { mergeMap } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class McaaEffects {
  constructor(
    private actions$: Actions<McaaActions.mcaaActionsUnion>,
    private mcaaAuthService: McaaAuthService,
    private cookieService: CookieService
  ) {}

  checkMcaaAuthentication$ = createEffect(() =>
    this.actions$.pipe(
      ofType(McaaActions.authenticateMcaaTokenOnLogin),
      mergeMap(() => {
        const mcaaAuthDetailsAsCookieString = this.cookieService.get('MEPMcaa');

        if (mcaaAuthDetailsAsCookieString) {
          const mcaaAuthDetails = JSON.parse(mcaaAuthDetailsAsCookieString);

          if (mcaaAuthDetails && this.isCookieMcaaAuthCookie(mcaaAuthDetails)) {
            //Existing Auth details will be undefined otherwise would be passing the same value twice
            return [
              McaaActions.authenticateMcaaToken({
                mcaaAuthDetails: mcaaAuthDetails,
                isAtLogonCheck: true,
                existingMcaaAuthDetails: undefined,
              }),
              McaaActions.authenticateMcaaTokenOnLoginCalled(),
            ];
          }
        }

        return [McaaActions.mcaaAuthenticationTokenNotFound()];
      })
    )
  );

  authenticateMcaaToken$ = createEffect(() =>
    this.actions$.pipe(
      ofType(McaaActions.authenticateMcaaToken),
      switchMap((action) => {
        return this.isTokenValid$(
          action.payload.mcaaAuthDetails,
          action.payload.existingMcaaAuthDetails,
          action.payload.isAtLogonCheck
        );
      })
    )
  );

  private isTokenValid$ = (mcaaAuthDetails, existingMcaaAuthDetails, isAtLogonCheck) => {
    return this.mcaaAuthService.isTokenValid(mcaaAuthDetails.mcaaToken).pipe(
      map((tokenValid) => {
        const mcaaAuthDetailsToSave = {
          mcaaToken: mcaaAuthDetails.mcaaToken,
          mcaaLinkDate: mcaaAuthDetails.mcaaLinkDate ? mcaaAuthDetails.mcaaLinkDate : new Date(),
          mcaaTokenExpired: false,
        };

        if (tokenValid === true) {
          this.setMcaaAuthCookie(mcaaAuthDetailsToSave);
          return McaaActions.saveMcaaDetails(mcaaAuthDetailsToSave);
        }

        if (isAtLogonCheck) {
          // Can assume the token has expired
          mcaaAuthDetailsToSave.mcaaTokenExpired = true;
          this.setMcaaAuthCookie(mcaaAuthDetailsToSave);
          return McaaActions.expireMcaaToken(mcaaAuthDetailsToSave);
        }

        if (existingMcaaAuthDetails?.mcaaToken) {
          mcaaAuthDetailsToSave.mcaaTokenExpired = true;
          this.setMcaaAuthCookie(mcaaAuthDetailsToSave);
          return McaaActions.expireMcaaToken(mcaaAuthDetailsToSave);
        }

        return McaaActions.failedMcaaAuthentication();
      }),
      catchError((_) => {
        // this.toastService.error('An error has occurred during MCAA authentication.');
        // return of(new FailedMcaaAuthentication(action.existingMcaaAuthDetails));
        // HON-2040 MW 01/10/19 : [MCAA] Backstop for WebLem service unavailability
        //                        The commented lines above can be reinstated once MCAA services are stabilised.
        const mcaaAuthDetailsToSave = {
          mcaaToken: mcaaAuthDetails.mcaaToken,
          mcaaLinkDate: mcaaAuthDetails.mcaaLinkDate ? mcaaAuthDetails.mcaaLinkDate : new Date(),
          mcaaTokenExpired: false,
        };

        this.setMcaaAuthCookie(mcaaAuthDetailsToSave);
        return of(McaaActions.saveMcaaDetails(mcaaAuthDetailsToSave));
      })
    );
  };

  private setMcaaAuthCookie(mcaaAuthDetailsToSave) {
    this.cookieService.set('MEPMcaa', JSON.stringify(mcaaAuthDetailsToSave), { expires: 90 });
  }

  private isCookieMcaaAuthCookie(cookie): cookie is McaaAuthDetails {
    const mcaa = cookie as McaaAuthDetails;
    return mcaa.mcaaTokenExpired != null && mcaa.mcaaLinkDate != null && mcaa.mcaaToken != null;
  }
}
