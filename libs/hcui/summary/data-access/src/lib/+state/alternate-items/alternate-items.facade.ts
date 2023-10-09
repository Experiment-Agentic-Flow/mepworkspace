import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { AlternateItemSelected, SummaryActionTypes } from '../summary.actions';
import { Store } from '@ngrx/store';
import { SummaryPartialState } from '../summary.reducer';

@Injectable({
  providedIn: 'root',
})
export class AlternateItemsFacade {
  constructor(private actions$: Actions, private store: Store<SummaryPartialState>) {}

  getReplacedItemDetailSuccess$ = this.actions$.pipe(ofType(SummaryActionTypes.GetReplacedItemDetailSuccess));

  alternateItemSelected(replacedId: string) {
    this.store.dispatch(new AlternateItemSelected(replacedId));
  }
}
