import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { ScheduleitemsPartialState } from './scheduleitems.reducer';
import { scheduleitemsQuery } from './scheduleitems.selectors';
import { LoadScheduleitems } from './scheduleitems.actions';

@Injectable()
export class ScheduleitemsFacade {
  loaded$ = this.store.pipe(select(scheduleitemsQuery.getLoaded));
  allScheduleitems$ = this.store.pipe(select(scheduleitemsQuery.getAllScheduleitems));
  selectedScheduleitems$ = this.store.pipe(select(scheduleitemsQuery.getSelectedScheduleitems));

  constructor(private store: Store<ScheduleitemsPartialState>) {}

  loadAll() {
    this.store.dispatch(new LoadScheduleitems());
  }
}
