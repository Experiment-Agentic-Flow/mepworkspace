import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';
import * as ScheduleItemActions from './schedule-items.actions';
import { ScheduleItemsPartialState } from './schedule-items.reducer';
import { scheduleItemsQuery, unassignedScheduleItemsQuery } from './schedule-items.selectors';
import { ScheduleItem } from '../../models/schedule-item.model';
import { ScheduleItemType } from '../../models/schedule-item-type.model';
import { map } from 'rxjs/operators';
import * as _ from 'lodash';

@Injectable()
export class ScheduleItemsFacade {
  scheduleItems$ = this.store.pipe(
    select(scheduleItemsQuery.getScheduleItems)
  );

  scheduleItemTypes$ = this.store.pipe(
    select(scheduleItemsQuery.getScheduleItemTypes),
  );

  unassignedScheduleItems$ = this.store.pipe(
    select(unassignedScheduleItemsQuery.getUnassignedScheduleItems),
  );

  constructor(private store: Store<ScheduleItemsPartialState>) { }

  loadAll() {
    this.store.dispatch(ScheduleItemActions.loadScheduleItems());
    this.store.dispatch(ScheduleItemActions.loadScheduleItemTypes());
  }

  loadUnassignedScheduleItems() {
    this.store.dispatch(ScheduleItemActions.loadUnassignedScheduleItems());
  }

  saveScheduleItem(scheduleItem: ScheduleItem) {
    this.store.dispatch(ScheduleItemActions.addScheduleItemOptimistic(scheduleItem));
  }

  saveScheduleItemType(scheduleItemType: ScheduleItemType) {
    this.store.dispatch(ScheduleItemActions.addScheduleItemTypeOptimistic(scheduleItemType));
  }
}