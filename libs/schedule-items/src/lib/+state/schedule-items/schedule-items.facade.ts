import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';
import * as ScheduleItemActions from './schedule-items.actions';
import { ScheduleItemsPartialState } from './schedule-items.reducer';
import { scheduleItemsQuery } from './schedule-items.selectors';
import { ScheduleItem } from '../../models/schedule-item.model';
import { ScheduleItemType } from '../../models/schedule-item-type.model';
import * as _ from 'lodash';
import { BehaviorSubject } from 'rxjs';

@Injectable()
export class ScheduleItemsFacade {
  private SelectedScheduleItems: BehaviorSubject<string[]> = new BehaviorSubject([]); // Maintains the UI list of which schedule items are selected
  SelectedScheduleItems$ = this.SelectedScheduleItems.asObservable();

  scheduleItems$ = this.store.pipe(
    select(scheduleItemsQuery.getScheduleItems)
  );

  scheduleItemTypes$ = this.store.pipe(
    select(scheduleItemsQuery.getScheduleItemTypes),
  );

  unassignedScheduleItems$ = this.store.pipe(
    select(scheduleItemsQuery.getUnassignedScheduleItems),
  );

  constructor(private store: Store<ScheduleItemsPartialState>) { }

  setSelectedScheduleItems(items: string[]) {
    this.SelectedScheduleItems.next(items);
  }

  loadAll() {
    this.store.dispatch(ScheduleItemActions.loadScheduleItems());
    this.store.dispatch(ScheduleItemActions.loadScheduleItemTypes());
  }

  loadUnassignedScheduleItems() {
    this.store.dispatch(ScheduleItemActions.loadUnassignedScheduleItems());
  }

  addScheduleItem(scheduleItem: ScheduleItem) {
    this.store.dispatch(ScheduleItemActions.addScheduleItemOptimistic(scheduleItem));
  }

  saveScheduleItem(scheduleItem: ScheduleItem) {
    this.store.dispatch(ScheduleItemActions.saveScheduleItemOptimistic(scheduleItem));
  }

  saveScheduleItemType(scheduleItemType: ScheduleItemType) {
    this.store.dispatch(ScheduleItemActions.addScheduleItemTypeOptimistic(scheduleItemType));
  }
}