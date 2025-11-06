import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { SchedulesFacade } from '../+state/schedules.facade';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';

/**
 * `SchedulesApiService`
 * Provides access to schedules related state and operations
 */
@Injectable({
  providedIn: 'root',
})
export class SchedulesApiService {
  readonly createAiDesignationsSuccess$: Observable<{drawingId: string}> = this.schedulesFacade.createAiDesignationsSuccess$;
  
  constructor(private schedulesFacade: SchedulesFacade) {}

  scheduleDrawingSelected(drawing: Drawing | null) {
    this.schedulesFacade.scheduleDrawingSelected(drawing);
  }

  deleteAllSchedules(){
    this.schedulesFacade.deleteAllSchedules();
  }

   createAiDesignationsAndContentList(estimateId: string, designations: any[], contentList: ContentList, listCategories: string, drawingId: string) {
      this.schedulesFacade.createAiDesignationsAndContentList(estimateId, designations, contentList, listCategories, drawingId);
    }

  
}