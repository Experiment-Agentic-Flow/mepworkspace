import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as TypicalsActions from './typicals.actions';
import { Actions, ofType } from '@ngrx/effects';
import { TypicalsPartialState } from './typicals.reducer';

@Injectable({
  providedIn: 'root',
})
export class TypicalsFacade {
  typicalSaveSuccess$ = this.actions$.pipe(ofType(TypicalsActions.saveTypicalSuccess));

  constructor(private actions$: Actions, private store: Store<TypicalsPartialState>) {}

  saveTypical(request: boolean) {
    this.store.dispatch(TypicalsActions.saveTypical({ request }));
  }
}
