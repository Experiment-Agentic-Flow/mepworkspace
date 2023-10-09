import { Injectable } from '@angular/core';
import { AlternateItemSelected } from '../summary.actions';
import { Store } from '@ngrx/store';
import { SummaryPartialState } from '../summary.reducer';
import { summaryQuery } from '../summary.selectors';

@Injectable({
  providedIn: 'root',
})
export class AlternateItemsFacade {
  constructor(private store: Store<SummaryPartialState>) {}

  selectedReplacedItemDetail$ = this.store.select(summaryQuery.getSelectedReplacedItemDetail);

  alternateItemSelected(replacedId: string) {
    this.store.dispatch(new AlternateItemSelected(replacedId));
  }
}
