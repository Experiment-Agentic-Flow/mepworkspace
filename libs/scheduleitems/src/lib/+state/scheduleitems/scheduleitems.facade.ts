import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';

import { ScheduleitemsPartialState } from './scheduleitems.reducer';
import { scheduleitemsQuery } from './scheduleitems.selectors';
import { LoadScheduleitems, SaveScheduleitem } from './scheduleitems.actions';
import { ScheduleItem } from '../../models/scheduleitem.model';

@Injectable()
export class ScheduleitemsFacade {
  loaded$ = this.store.pipe(select(scheduleitemsQuery.getLoaded));
  allScheduleItems$ = this.store.pipe(select(scheduleitemsQuery.getAllScheduleitems));
  scheduleItemTypes$ = this.store.pipe(select(scheduleitemsQuery.getScheduleItemTypes));

  constructor(private store: Store<ScheduleitemsPartialState>) {}

  loadAll() {
    this.store.dispatch(new LoadScheduleitems());
  }

  saveScheduleitem(scheduleitem: ScheduleItem) {
    this.store.dispatch(new SaveScheduleitem(scheduleitem));
  }
}