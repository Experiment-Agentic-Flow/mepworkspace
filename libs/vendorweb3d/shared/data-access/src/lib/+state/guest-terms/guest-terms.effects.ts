import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Action, Store } from '@ngrx/store';
import * as GuestTermsActions from './guest-terms.actions';
import { map, withLatestFrom } from 'rxjs';
import { StateRestoreService } from '../../services/state-restore/state-restore.service';
import { GuestTermsState, initialGuestTermsState } from './guest-terms.reducer';
import { selectGuestTermsState } from './guest-terms.selectors';

@Injectable()
export class Vendorweb3dGuestTermsEffects {
  constructor(
    protected actions$: Actions,
    protected stateRestoreService: StateRestoreService,
    protected store: Store<{ guestTerms: GuestTermsState }>
  ) {}

  ngrxOnInitEffects(): Action {
    return { type: GuestTermsActions.guestTermsEffectsInit.type };
  }

  initEffect$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GuestTermsActions.guestTermsEffectsInit),
      withLatestFrom(this.store.select(selectGuestTermsState)),
      map(([_, currentState]) => {
        const restoredState = this.stateRestoreService.restoreState(currentState, initialGuestTermsState);

        return GuestTermsActions.updateGuestTermsState({ restoredState });
      })
    )
  );
}
