import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';
import { summariesQuery } from './summaries.selectors';
import { SummariesPartialState } from './summaries.reducer';
import { LoadSummaries } from './summaries.actions';


@Injectable({
  providedIn: 'root'
})
export class SummariesFacade {
  allSummaries$ = this.store.pipe(select(summariesQuery.getAllSummaries));


  constructor(private store: Store<SummariesPartialState>) {}

  loadAllSummaries() {
    this.store.dispatch(new LoadSummaries());
  }

}
