import { Injectable } from '@angular/core';
import { take, map } from 'rxjs/operators';
import { select, Store } from '@ngrx/store';
import * as ScheduleItemActions from './schedule-items.actions';
import { ScheduleItemsPartialState } from './schedule-items.reducer';
import { scheduleItemsQuery } from './schedule-items.selectors';
import { ScheduleItem } from '../../models/schedule-item.model';
import { StateService } from '../../application-services/state.service';

@Injectable()
export class ScheduleItemsFacade {
  scheduleItems$ = this.store.pipe(
    select(scheduleItemsQuery.getScheduleItems)
  );
  scheduleItemTypes$ = this.store.pipe(
    select(scheduleItemsQuery.getScheduleItemTypes)
  );

  constructor(private store: Store<ScheduleItemsPartialState>, private stateService: StateService) { }

  loadAll() {
    this.store.dispatch(ScheduleItemActions.loadScheduleItems());
    this.store.dispatch(ScheduleItemActions.loadScheduleItemTypes());
  }

  saveScheduleItem(scheduleItem: ScheduleItem) {
    this.stateService.selectedEstimateId$.pipe(
      take(1)
    ).subscribe((estimateId) => {
      const newScheduleItem = { estimateId: estimateId, ...scheduleItem };
      this.store.dispatch(ScheduleItemActions.saveScheduleItem(newScheduleItem));
    });
  }
}