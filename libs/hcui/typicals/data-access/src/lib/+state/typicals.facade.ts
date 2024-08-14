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
  existingTypicals$ = this.store.select(typicalsQuery.getExistingTypicals);

  constructor(private store: Store<TypicalsPartialState>) {}

  createTypical(typicalData: { estimateId: string; name: string }) {
    this.store.dispatch(TypicalsActions.createTypical({ typicalData }));
  }

  resetTypicalCreated() {
    this.store.dispatch(TypicalsActions.resetTypicalCreated());
  }
}
