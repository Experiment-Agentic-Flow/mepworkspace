import { Injectable, inject } from '@angular/core';
import { Actions, ROOT_EFFECTS_INIT, createEffect, ofType } from '@ngrx/effects';
import {
  ClearToken,
  GetSession,
  MepAuthenticateFacade,
  MepAuthenticateActionTypes,
  SessionToken,
  SetToken,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { combineLatest, EMPTY } from 'rxjs';
import { filter, map, tap, withLatestFrom, catchError } from 'rxjs/operators';
import { FabuiSessionRestoreService } from '../module-services/fabui-session-restore.service';
import { WebStorageIdentityService } from '@hcworkspace/fabui/shared/web-storage/data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

/**
 * FabUI-specific authentication effects
 *
 * Extends the shared MepAuthenticateEffects to provide local persistence
 * of session tokens to sessionStorage for secure session restoration on page refresh.
 */
@Injectable({ providedIn: 'root' })
export class FabuiSessionPersistenceEffects {
  
  private actions$ = inject(Actions);
  private sessionRestore = inject(FabuiSessionRestoreService);
  private mepAuthenticateFacade = inject(MepAuthenticateFacade);
  private webStorageIdentity = inject(WebStorageIdentityService);
  private customerFacade = inject(CustomerFacade);
  
  private isDetachedPopupWindow(): boolean {
    return window.location.pathname.includes('/detached-bom') && Boolean(window.opener);
  }

  restoreSessionTokenOnStartup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ROOT_EFFECTS_INIT),
      map(() => this.sessionRestore.restoreSessionToken()),
      filter((sessionToken): sessionToken is SessionToken => Boolean(sessionToken?.accessToken)),
      map((sessionToken) => new SetToken(sessionToken))
    )
  );

  /**
   * Validate restored session after effects are fully initialized.
   * This avoids dispatching GetSession too early during bootstrap.
   */
  validateRestoredSessionOnStartup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ROOT_EFFECTS_INIT, MepAuthenticateActionTypes.SetToken),
      withLatestFrom(
        this.mepAuthenticateFacade.sessionToken$,
        this.sessionRestore.restoredSessionValidationStatus$
      ),
      filter(
        ([_, sessionToken, sessionValidationStatus]) =>
          Boolean(sessionToken?.accessToken) &&
          sessionValidationStatus === 'pending' &&
          !this.isDetachedPopupWindow()
      ),
      map(() => new GetSession())
    )
  );

  /**
   * Detached popup windows can restore auth from the opener context, so avoid
   * startup GetSession validation that may race and trigger a login redirect.
   */
  skipDetachedPopupValidation$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ROOT_EFFECTS_INIT, MepAuthenticateActionTypes.SetToken),
        withLatestFrom(
          this.mepAuthenticateFacade.sessionToken$,
          this.sessionRestore.restoredSessionValidationStatus$
        ),
        filter(
          ([_, sessionToken, sessionValidationStatus]) =>
            Boolean(sessionToken?.accessToken) &&
            sessionValidationStatus === 'pending' &&
            this.isDetachedPopupWindow()
        ),
        tap(() => {
          this.sessionRestore.markRestoredSessionValidationValid();
        })
      ),
    { dispatch: false }
  );

  completeRestoredSessionValidation$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(MepAuthenticateActionTypes.SessionAcquired),
        tap(() => {
          this.sessionRestore.markRestoredSessionValidationValid();
        })
      ),
    { dispatch: false }
  );

  clearInvalidRestoredSession$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.GetSessionError),
      tap(() => {
        this.sessionRestore.markRestoredSessionValidationInvalid();
      }),
      map(() => new ClearToken())
    )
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
   * Atomically sync both tenantId and userId into WebStorageIdentityService
   * whenever either the customer or sessionToken streams emit.
   * Using combineLatest + a single update() call ensures both fields are
   * set in one signal write, preventing a race between concurrent emissions.
   */
  syncWebStorageIdentity$ = createEffect(
    () =>
      combineLatest([
        this.customerFacade.customer$,
        this.mepAuthenticateFacade.sessionToken$,
      ]).pipe(
        tap(([customer, sessionToken]) => {
          this.webStorageIdentity.update(
            customer?.accountId ?? null,
            sessionToken?.uuid ?? null
          );
        }),
        catchError(() => {
          // On any error, clear both identity fields to avoid stale values
          this.webStorageIdentity.update(null, null);
          return EMPTY;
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
}
