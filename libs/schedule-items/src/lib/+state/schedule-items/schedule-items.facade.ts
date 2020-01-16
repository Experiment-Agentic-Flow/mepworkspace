import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';
import * as ScheduleItemActions from './schedule-items.actions';
import { ScheduleItemsPartialState } from './schedule-items.reducer';
import { scheduleItemsQuery } from './schedule-items.selectors';
import { ScheduleItem } from '../../models/schedule-item.model';

@Injectable()
export class ScheduleItemsFacade {
  scheduleItems$ = this.store.pipe(
    select(scheduleItemsQuery.getScheduleItems)
  );

  scheduleItemTypes$ = this.store.pipe(
    select(scheduleItemsQuery.getScheduleItemTypes)
  );

  constructor(private store: Store<ScheduleItemsPartialState>) { }

  loadAll() {
    this.store.dispatch(ScheduleItemActions.loadScheduleItems());
    this.store.dispatch(ScheduleItemActions.loadScheduleItemTypes());
  }

  loadScheduleItems() {
    this.store.dispatch(ScheduleItemActions.loadScheduleItems());
  }

  loadScheduleItemTypes() {
    this.store.dispatch(ScheduleItemActions.loadScheduleItemTypes());
  }

  saveScheduleItem(scheduleItem: ScheduleItem) {
    this.store.dispatch(ScheduleItemActions.saveScheduleItem(scheduleItem));
  }
}