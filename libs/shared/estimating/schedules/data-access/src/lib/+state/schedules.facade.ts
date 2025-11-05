import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import {
  loadSchedules,
  selectSchedule,
  clearSelectedSchedule,
} from './schedules.actions';
import {
  getSchedules,
  getSelectedSchedule,
  getSelectedScheduleId,
  getSchedulesLoading,
  getSchedulesError,
} from './schedules.selectors';

@Injectable({
  providedIn: 'root',
})
export class SchedulesFacade {
  private store = inject(Store);

  // Selectors
  public readonly schedules$ = this.store.select(getSchedules);
  public readonly selectedSchedule$ = this.store.select(getSelectedSchedule);
  public readonly selectedScheduleId$ = this.store.select(getSelectedScheduleId);
  public readonly loading$ = this.store.select(getSchedulesLoading);
  public readonly error$ = this.store.select(getSchedulesError);

  // Actions
  public loadSchedules(): void {
    this.store.dispatch(loadSchedules());
  }

  public selectSchedule(scheduleId: string): void {
    this.store.dispatch(selectSchedule({ scheduleId }));
  }

  public clearSelectedSchedule(): void {
    this.store.dispatch(clearSelectedSchedule());
  }
}