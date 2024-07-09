import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as TypicalsActions from './typicals.actions';
import { Actions, ofType } from '@ngrx/effects';
import { TypicalsPartialState } from './typicals.reducer';

@Injectable({
  providedIn: 'root',
})
export class TypicalsFacade {
  typicalCreateSuccess$ = this.actions$.pipe(ofType(TypicalsActions.typicalCreateSuccess));

  constructor(private actions$: Actions, private store: Store<TypicalsPartialState>) {}

  createTypical(request: boolean) {
    this.store.dispatch(TypicalsActions.createTypical({ request }));
  }
}
