import { Injectable, Signal } from '@angular/core';
import { Observable, of } from 'rxjs';
import { SchedulesFacade } from '../+state/schedules.facade';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { AISchedule } from '@hcworkspace/shared/estimating/schedules/model';

/**
 * `SchedulesApiService`
 * Provides access to schedules related state and operations
 */
@Injectable({
  providedIn: 'root',
})
export class SchedulesApiService {
  readonly createAiDesignationsSuccess$: Observable<{drawingId: string}> = this.schedulesFacade.createAiDesignationsSuccess$;
  readonly createAiDesignationsFailed$: Observable<{ correlationId: string, description: string, errorMessage: string }> = this.schedulesFacade.createAiDesignationsFailed$;
  readonly aiSelectedDrawing: Signal<Drawing | undefined> = this.schedulesFacade.aiSelectedDrawing;
  readonly aiSelectedDrawing$: Observable<Drawing | undefined> = this.schedulesFacade.aiSelectedDrawing$;
  readonly aiSchedules: Signal<AISchedule[]> = this.schedulesFacade.aiSchedules;
  readonly aiSchedulesCreated: Signal<AISchedule[]> = this.schedulesFacade.aiSchedulesCreated;
  
  constructor(private schedulesFacade: SchedulesFacade) {}

  scheduleDrawingSelected(drawing: Drawing | null) {
    this.schedulesFacade.scheduleDrawingSelected(drawing);
  }

  deleteAllSchedules(){
    this.schedulesFacade.deleteAllSchedules();
  }

  createAiDesignationsAndContentList(
    estimateId: string,
    listCategories: string,
    schedules: Array<{
      designations: any[];
      contentList: ContentList;
      drawingId: string;
    }>
  ): void {
    this.schedulesFacade.createAiDesignationsAndContentList(estimateId, listCategories, schedules);
  }

  onShowHideAISChedulesPreviewPanelClicked(): void {
    this.schedulesFacade.onShowHideAISChedulesPreviewPanelClicked();
  }
}