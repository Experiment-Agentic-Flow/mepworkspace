import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as TypicalsActions from './typicals.actions';
import { Actions, ofType } from '@ngrx/effects';
import { TypicalsPartialState } from './typicals.reducer';

@Injectable({
  providedIn: 'root',
})
export class TypicalsFacade {
  typicalSavedSuccess$ = this.actions$.pipe(ofType(TypicalsActions.savedTypicalSuccess));

  constructor(private actions$: Actions, private store: Store<TypicalsPartialState>) {}
}
