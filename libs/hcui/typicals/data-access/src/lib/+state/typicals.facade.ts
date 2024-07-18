import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as TypicalsActions from './typicals.actions';
import { TypicalsPartialState } from './typicals.reducer';
import { typicalsQuery } from './typicals.selectors';

@Injectable({
  providedIn: 'root',
})
export class TypicalsFacade {
  isTypicalSuccessfullyCreated$ = this.store.select(typicalsQuery.getIsTypicalSuccessfullyCreated);

  constructor(private store: Store<TypicalsPartialState>) {}

  createTypical(request: boolean) {
    this.store.dispatch(TypicalsActions.createTypical({ request }));
  }

  resetTypicalCreated() {
    this.store.dispatch(TypicalsActions.resetTypicalCreated());
  }
}
