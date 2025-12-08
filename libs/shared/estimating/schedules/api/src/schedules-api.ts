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

   /**
   * Currently selected thumbnail drawing for Schedules as an Observable.
   */
  aiSelectedDrawing: Signal<Drawing | undefined>;

  aiSchedules: Signal<AISchedule[]>;

  /**
   * Currently selected thumbnail drawing for Schedules as a signal.
   */
  aiSelectedDrawing$: Observable<Drawing | undefined>;

  abstract scheduleDrawingSelected(drawing: Drawing | null);

  abstract deleteAllSchedules();

  abstract createAiDesignationsAndContentList(estimateId: string, designations: any[], contentList: ContentList, listCategories: string, drawingId: string);

  abstract onShowHideAISChedulesPreviewPanelClicked(): void;
 

}
