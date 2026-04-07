import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import {
  MepAuthenticateActionTypes,
  SetToken,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { tap } from 'rxjs/operators';
import { FabuiDesignSessionRestoreService } from '../module-services/fabui-design-session-restore.service';

/**
 * FabUI Design-specific authentication effects.
 *
 * Extends the shared MepAuthenticateEffects to provide local persistence
 * of session tokens to sessionStorage for secure session restoration on page refresh.
 */
@Injectable({ providedIn: 'root' })
export class FabuiDesignSessionPersistenceEffects {
  /**
   * Persist session token to sessionStorage when SetToken action is dispatched.
   * This allows the token to survive page refresh while remaining secure.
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
   * Clear session token from sessionStorage when user logs out.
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

  constructor(
    private actions$: Actions,
    private sessionRestore: FabuiDesignSessionRestoreService
  ) {}
}
