import { Injectable, Signal } from '@angular/core';
import { Observable, of } from 'rxjs';
import { SchedulesFacade } from '../+state/schedules.facade';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { AISchedule, Designation } from '@hcworkspace/shared/estimating/schedules/model';
import { SchedulesApi } from '@hcworkspace/shared/estimating/schedules/api';

/**
 * `SchedulesApiService`
 * Provides access to schedules related state and operations
 */
@Injectable({
  providedIn: 'root',
})
export class SchedulesApiService implements SchedulesApi {
  readonly createAiDesignationsSuccess$: Observable<{ drawingId: string }> =
    this.schedulesFacade.createAiDesignationsSuccess$;
  readonly createAiDesignationsFailed$: Observable<{
    correlationId: string;
    description: string;
    errorMessage: string;
  }> = this.schedulesFacade.createAiDesignationsFailed$;
  readonly loadSchedulesSuccess$: Observable<{ schedules: AISchedule[] }> = this.schedulesFacade.loadSchedulesSuccess$;
  readonly aiSelectedDrawing: Signal<Drawing | undefined> = this.schedulesFacade.aiSelectedDrawing;
  readonly aiSelectedDrawing$: Observable<Drawing | undefined> = this.schedulesFacade.aiSelectedDrawing$;
  readonly aiSchedulesPending: Signal<AISchedule[]> = this.schedulesFacade.aiSchedulesPending;
  readonly aiSchedulesCreated: Signal<AISchedule[]> = this.schedulesFacade.aiSchedulesCreated;
  readonly loadedSchedules: Signal<AISchedule[]> = this.schedulesFacade.loadedSchedules;
  readonly loadedSchedules$: Observable<AISchedule[]> = this.schedulesFacade.loadedSchedules$;
  readonly loadSchedulesFailed$: Observable<any> = this.schedulesFacade.loadSchedulesFailed$;
  readonly schedulesLoaded: Signal<boolean> = this.schedulesFacade.schedulesLoaded;

  constructor(private schedulesFacade: SchedulesFacade) {}

  scheduleDrawingSelected(drawing: Drawing | null) {
    this.schedulesFacade.scheduleDrawingSelected(drawing);
  }

  deleteAllSchedules() {
    this.schedulesFacade.deleteAllSchedules();
  }

  createAiDesignationsAndContentList(
    estimateId: string,
    listCategories: string,
    schedules: Array<{
      designations: Designation[];
      contentList: ContentList;
      drawingId: string;
    }>
  ): void {
    this.schedulesFacade.createAiDesignationsAndContentList(estimateId, listCategories, schedules);
  }

  onShowHideAISChedulesPreviewPanelClicked(): void {
    this.schedulesFacade.onShowHideAISChedulesPreviewPanelClicked();
  }

  loadSchedules(estimateId: string, listCategories: string[][]): void {
    this.schedulesFacade.loadSchedules(estimateId, listCategories);
  }

  createSchedulesComplete(): void {
    this.schedulesFacade.createSchedulesComplete();
  }
}
