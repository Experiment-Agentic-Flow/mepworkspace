import { Observable } from "rxjs";
import { Drawing } from 'libs/shared/estimating/drawings/model/src/lib/models/drawing-model';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { Signal } from "@angular/core";
import { AISchedule } from '@hcworkspace/shared/estimating/schedules/model';



/**
 * `SchedulesApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class SchedulesApi {
 
  createAiDesignationsSuccess$: Observable<{drawingId: string}>;

  createAiDesignationsFailed$: Observable<{ correlationId: string, description: string, errorMessage: string }>;

  loadSchedulesSuccess$: Observable<{schedules: AISchedule[]}>;

  loadSchedulesFailed$: Observable<any>;

   /**
   * Currently selected thumbnail drawing for Schedules as an Observable.
   */
  aiSelectedDrawing: Signal<Drawing | undefined>;

  aiSchedulesPending: Signal<AISchedule[]>;

  aiSchedulesCreated: Signal<AISchedule[]>;

  loadedSchedules: Signal<AISchedule[]>;

  loadedSchedules$: Observable<AISchedule[]>;

  schedulesLoaded: Signal<boolean>;

  

  /**
   * Currently selected thumbnail drawing for Schedules as a signal.
   */
  aiSelectedDrawing$: Observable<Drawing | undefined>;

  abstract scheduleDrawingSelected(drawing: Drawing | null);

  abstract deleteAllSchedules();
  
  abstract createAiDesignationsAndContentList(
    estimateId: string,
    listCategories: string,
    schedules: Array<{
      designations: any[];
      contentList: ContentList;
      drawingId: string;
    }>
  ): void;

  abstract onShowHideAISChedulesPreviewPanelClicked(): void;

  abstract loadSchedules(estimateId: string, listCategories: string[][]): void;

  abstract createSchedulesComplete(): void;
}