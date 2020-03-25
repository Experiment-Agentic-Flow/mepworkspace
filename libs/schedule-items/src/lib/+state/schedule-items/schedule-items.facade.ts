import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';
import * as ScheduleItemActions from './schedule-items.actions';
import { ScheduleItemsPartialState, OptimisticUpdateStatus } from './schedule-items.reducer';
import { scheduleItemsQuery } from './schedule-items.selectors';
import { ScheduleItem } from '../../models/schedule-item.model';
import { ScheduleItemType } from '../../models/schedule-item-type.model';
import { map, withLatestFrom, delay, tap } from 'rxjs/operators';
import * as _ from 'lodash';
import { BehaviorSubject } from 'rxjs';
import { PickListViewModel } from '../../models/picklist.model';

@Injectable()
export class ScheduleItemsFacade {
  private SelectedScheduleItems: BehaviorSubject<PickListViewModel[]> = new BehaviorSubject([]); // Maintains the UI list of which schedule items are selected
  SelectedScheduleItems$ = this.SelectedScheduleItems.asObservable();

  optimisticUpdates$ = this.store.pipe(
    select(scheduleItemsQuery.getOptimisticUpdates),
  );

  anyPendingOptimisticUpdates$ = this.optimisticUpdates$.pipe(
    map(ou => {
      const allStatuses = [].concat(...Object.values(ou).map(a => a[a.length - 1]));
      return allStatuses.some(s => s === OptimisticUpdateStatus.PendingUpdate);
    })
  );

  scheduleItems$ = this.store.pipe(
    select(scheduleItemsQuery.getScheduleItems),
    withLatestFrom(this.optimisticUpdates$),
    map(([items, updates]) => items.filter(item => !updates[item.id] || updates[item.id].indexOf(OptimisticUpdateStatus.PendingDelete) === -1))
  );

  scheduleItemTypes$ = this.store.pipe(
    select(scheduleItemsQuery.getScheduleItemTypes),
  );

  unassignedScheduleItems$ = this.store.pipe(
    select(scheduleItemsQuery.getUnassignedScheduleItems),
  );

  setSelectedScheduleItems(items: PickListViewModel[]) {
    this.SelectedScheduleItems.next(items);
  }

  unassignedScheduleItemsLoaded$ = this.store.pipe(
    select(scheduleItemsQuery.getUnassignedScheduleItemsLoaded),
  );

  constructor(private store: Store<ScheduleItemsPartialState>) { }

  loadAll() {
    this.store.dispatch(ScheduleItemActions.loadScheduleItems());
    this.store.dispatch(ScheduleItemActions.loadScheduleItemTypes());
  }

  loadUnassignedScheduleItems() {
    this.store.dispatch(ScheduleItemActions.loadUnassignedScheduleItems());
  }

  resetUnassignedScheduleItems() {
    this.store.dispatch(ScheduleItemActions.resetUnassignedScheduleItems());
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

  deleteScheduleItem(scheduleItem: ScheduleItem) {
    this.store.dispatch(ScheduleItemActions.deleteScheduleItemOptimistic(scheduleItem));
  }
}
