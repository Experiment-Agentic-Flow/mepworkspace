import { Injectable } from '@angular/core';
import { Actions, ROOT_EFFECTS_INIT, createEffect, ofType } from '@ngrx/effects';
import {
  GetSession,
  MepAuthenticateFacade,
  MepAuthenticateActionTypes,
  SetToken,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { filter, map, tap, withLatestFrom } from 'rxjs/operators';
import { FabuiSessionRestoreService } from '../module-services/fabui-session-restore.service';

/**
 * FabUI-specific authentication effects
 *
 * Extends the shared MepAuthenticateEffects to provide local persistence
 * of session tokens to sessionStorage for secure session restoration on page refresh.
 */
@Injectable({ providedIn: 'root' })
export class FabuiSessionPersistenceEffects {
  /**
   * Validate restored session after effects are fully initialized.
   * This avoids dispatching GetSession too early during bootstrap.
   */
  validateRestoredSessionOnStartup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ROOT_EFFECTS_INIT),
      withLatestFrom(
        this.mepAuthenticateFacade.sessionToken$,
        this.sessionRestore.restoredSessionValidationStatus$
      ),
      filter(
        ([_, sessionToken, sessionValidationStatus]) =>
          Boolean(sessionToken?.accessToken) && sessionValidationStatus === 'pending'
      ),
      map(() => new GetSession())
    )
  );

  completeRestoredSessionValidation$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          MepAuthenticateActionTypes.SessionAcquired,
          MepAuthenticateActionTypes.GetSessionError
        ),
        tap((action: { type: string }) => {
          if (action.type === MepAuthenticateActionTypes.SessionAcquired) {
            this.sessionRestore.markRestoredSessionValidationValid();
            return;
          }

          this.sessionRestore.markRestoredSessionValidationInvalid();
        })
      ),
    { dispatch: false }
  );

  /**
   * Persist session token to sessionStorage when SetToken action is dispatched
   * This allows the token to survive page refresh while remaining secure
   */
  persistSessionToken$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.SetToken),
      tap((action: SetToken) => {
        this.sessionRestore.saveSessionToken(action.payload);
      })
    ),
    { dispatch: false }
  );

  /**
   * Clear session token from sessionStorage when user logs out
   */
  clearSessionToken$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.CLEAR_TOKEN),
      tap(() => {
        this.sessionRestore.clearSessionToken();
      })
    ),
    { dispatch: false }
  );

  constructor(
    private actions$: Actions,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private sessionRestore: FabuiSessionRestoreService
  ) {}
}
