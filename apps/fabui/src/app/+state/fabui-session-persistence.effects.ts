import { Injectable, inject } from '@angular/core';
import { Actions, ROOT_EFFECTS_INIT, createEffect, ofType } from '@ngrx/effects';
import {
  GetSession,
  MepAuthenticateFacade,
  MepAuthenticateActionTypes,
  SetToken,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { filter, map, tap, withLatestFrom } from 'rxjs/operators';
import { FabuiSessionRestoreService } from '../module-services/fabui-session-restore.service';
import { WebStorageDataAccessConfig } from '@hcworkspace/fabui/shared/web-storage/data-access';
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
  private webStorageConfig = inject(WebStorageDataAccessConfig);
  private customerFacade = inject(CustomerFacade);
  
  private isDetachedPopupWindow(): boolean {
    return window.location.pathname.includes('/detached-bom') && Boolean(window.opener);
  }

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
        ofType(ROOT_EFFECTS_INIT),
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
   * Sync tenantId from customer.accountId into the WebStorageDataAccessConfig
   * so that per-tenant storage keys are correctly namespaced after login.
   */
  syncTenantIdToWebStorageConfig$ = createEffect(
    () =>
      this.customerFacade.customer$.pipe(
        tap((customer) => {
          this.webStorageConfig.tenantId = customer?.accountId ?? null;
        })
      ),
    { dispatch: false }
  );

  /**
   * Sync userId from sessionToken$.uuid into the WebStorageDataAccessConfig
   * so that per-user storage keys are correctly namespaced after login.
   */
  syncUserIdToWebStorageConfig$ = createEffect(
    () =>
      this.mepAuthenticateFacade.sessionToken$.pipe(
        tap((sessionToken) => {
          this.webStorageConfig.userId = sessionToken?.uuid ?? null;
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
