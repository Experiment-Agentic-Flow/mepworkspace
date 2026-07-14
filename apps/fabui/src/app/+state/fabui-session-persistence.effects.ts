import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { WebStorageIdentityService } from '@hcworkspace/fabui/shared/web-storage/data-access';
import {
  ClearToken,
  GetSession,
  MepAuthenticateActionTypes,
  MepAuthenticateFacade,
  SessionToken,
  SetToken,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Actions, ROOT_EFFECTS_INIT, createEffect, ofType } from '@ngrx/effects';
import { EMPTY, combineLatest } from 'rxjs';
import { catchError, filter, map, tap, withLatestFrom } from 'rxjs/operators';
import { FabuiSessionRestoreService } from '../module-services/fabui-session-restore.service';

/**
 * FabUI-specific authentication effects
 *
 * Extends the shared MepAuthenticateEffects to provide local persistence
 * of session tokens to sessionStorage for secure session restoration on page refresh.
 */
@Injectable({ providedIn: 'root' })
export class FabuiSessionPersistenceEffects {
  private actions$ = inject(Actions);
  private router = inject(Router);
  private sessionRestore = inject(FabuiSessionRestoreService);
  private mepAuthenticateFacade = inject(MepAuthenticateFacade);
  private webStorageIdentity = inject(WebStorageIdentityService);
  private customerFacade = inject(CustomerFacade);

  /**
   * Tracks the accessToken of the session restored from sessionStorage so that
   * a subsequent fresh-login SetToken can be distinguished from the restore's SetToken.
   */
  private restoredAccessToken: string | null = null;

  private isDetachedPopupWindow(): boolean {
    return window.location.pathname.includes('/detached-bom') && Boolean(window.opener);
  }

  restoreSessionTokenOnStartup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ROOT_EFFECTS_INIT),
      map(() => this.sessionRestore.restoreSessionToken()),
      filter((sessionToken): sessionToken is SessionToken => Boolean(sessionToken?.accessToken)),
      tap((sessionToken) => {
        // Record which token came from storage so fresh-login tokens can be identified later.
        this.restoredAccessToken = sessionToken.accessToken;
      }),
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
      withLatestFrom(this.mepAuthenticateFacade.sessionToken$, this.sessionRestore.restoredSessionValidationStatus$),
      filter(
        ([_, sessionToken, sessionValidationStatus]) =>
          Boolean(sessionToken?.accessToken) && sessionValidationStatus === 'pending' && !this.isDetachedPopupWindow()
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
        withLatestFrom(this.mepAuthenticateFacade.sessionToken$, this.sessionRestore.restoredSessionValidationStatus$),
        filter(
          ([_, sessionToken, sessionValidationStatus]) =>
            Boolean(sessionToken?.accessToken) && sessionValidationStatus === 'pending' && this.isDetachedPopupWindow()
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

  /**
   * When a fresh login's SetToken arrives while a restore validation is still pending or has
   * already failed, reset the restore status so route guards do not block the new session.
   *
   * Filter: only fires when the incoming token is different from the originally restored one,
   * which is the reliable signal that a fresh auth-server login has completed.
   */
  resetValidationOnFreshLoginToken$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(MepAuthenticateActionTypes.SetToken),
        withLatestFrom(this.sessionRestore.restoredSessionValidationStatus$),
        filter(([action, status]) => {
          const incomingAccessToken = (action as SetToken).payload?.accessToken;
          return (
            this.restoredAccessToken !== null &&
            incomingAccessToken !== this.restoredAccessToken &&
            (status === 'pending' || status === 'invalid')
          );
        }),
        tap(() => {
          // Cancel any stale restore validation so guards pass for the fresh session.
          this.sessionRestore.cancelPendingOrInvalidRestoreValidation();
          this.restoredAccessToken = null;
        })
      ),
    { dispatch: false }
  );

  clearInvalidRestoredSession$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.GetSessionError),
      withLatestFrom(this.mepAuthenticateFacade.sessionToken$),
      filter(([_, currentToken]) => {
        // Only clear the token when the store still holds the originally restored session.
        // If a fresh login token has since arrived (restoredAccessToken was nulled by
        // resetValidationOnFreshLoginToken$), skip ClearToken to avoid wiping a valid session.
        return !currentToken?.accessToken || currentToken.accessToken === this.restoredAccessToken;
      }),
      tap(() => {
        this.sessionRestore.markRestoredSessionValidationInvalid();
        // restoredAccessToken is intentionally NOT nulled here.
        // It must survive until resetValidationOnFreshLoginToken$ fires so that
        // a subsequent fresh-login SetToken can be detected and the status
        // reset from 'invalid' to 'not-required' before the route guard runs.
      }),
      map(() => new ClearToken())
    )
  );

  /**
   * When the server rejects a restored session while the user is on the login callback
   * page (/login?code=...), reload the page so LoginComponent can process the fresh
   * TpaaS code via a clean startup. This prevents a blank screen that occurs when
   * LoginComponent is reused (Angular route-reuse) after canActivateAfterSessionValidation
   * rejects the /customers route due to the 'invalid' session validation status.
   *
   * Placed after clearInvalidRestoredSession$ so that effect's synchronous ClearToken
   * dispatch (and the resulting clearSessionToken$ call) completes before the reload fires.
   */
  reloadOnSessionErrorWithCode$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(MepAuthenticateActionTypes.GetSessionError),
        withLatestFrom(this.mepAuthenticateFacade.sessionToken$),
        filter(
          ([_, currentToken]) => !currentToken?.accessToken || currentToken.accessToken === this.restoredAccessToken
        ),
        filter(() => {
          const url = this.router.url;
          return url.includes('/login') && (url.includes('?code=') || url.includes('&code='));
        }),
        tap(() => setTimeout(() => this.reloadPage(), 0))
      ),
    { dispatch: false }
  );

  /** @internal Extracted for testability; wraps window.location.reload(). */
  reloadPage(): void {
    window.location.reload();
  }

  /**
   * Persist session token to sessionStorage when SetToken action is dispatched
   * This allows the token to survive page refresh while remaining secure
   */
  persistSessionToken$ = createEffect(
    () =>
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
      combineLatest([this.customerFacade.customer$, this.mepAuthenticateFacade.sessionToken$]).pipe(
        tap(([customer, sessionToken]) => {
          this.webStorageIdentity.update(customer?.accountId ?? null, sessionToken?.uuid ?? null);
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
  clearSessionToken$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(MepAuthenticateActionTypes.CLEAR_TOKEN),
        tap(() => {
          this.sessionRestore.clearSessionToken();
        })
      ),
    { dispatch: false }
  );
}
