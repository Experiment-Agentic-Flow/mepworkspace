import { Inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as SchedulesActions from './schedules.actions';
import { schedulesQuery } from './schedules.selectors';
import { Drawing } from 'libs/shared/estimating/drawings/model/src/lib/models/drawing-model';
import { AI_DESIGNATIONS_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/shared/estimating/schedules/tokens';
import { createSignalRHub, stopSignalRHub } from 'ngrx-signalr-core';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { Actions, ofType } from '@ngrx/effects';
import { SchedulesPartialState } from './schedules.reducer';
import { AiDesignationsOrchestrationRequest, Designation, ScheduleCategory } from '@hcworkspace/shared/estimating/schedules/model';

@Injectable({
  providedIn: 'root',
})
export class SchedulesFacade {
  constructor(
    protected store: Store<SchedulesPartialState>,
    private actions$: Actions,
    @Inject(AI_DESIGNATIONS_SAGA_HUB_HOST_URI_BASE) private aiDesignationsSagaHub
  ) {}

  aiSchedulesPending$ = this.store.select(schedulesQuery.getAiSchedulesPending);
  showAISchedulesPreviewPanel = this.store.selectSignal(schedulesQuery.getShowAISchedulesPreviewPanel);
  aiSelectedDrawing = this.store.selectSignal(schedulesQuery.getAiSelectedDrawing);
  aiSelectedDrawing$ = this.store.select(schedulesQuery.getAiSelectedDrawing);
  aiSchedulesPending = this.store.selectSignal(schedulesQuery.getAiSchedulesPending);
  loadedSchedules = this.store.selectSignal(schedulesQuery.getLoadedSchedules);
  loadedSchedules$ = this.store.select(schedulesQuery.getLoadedSchedules);
  aiSchedulesCreated = this.store.selectSignal(schedulesQuery.getAiSchedulesCreated);
  aiSchedulesInProgress = this.store.selectSignal(schedulesQuery.getAiSchedulesInProgress);
  currentSchedule = this.store.selectSignal(schedulesQuery.getCurrentSchedule);
  createAiDesignationsSuccess$ = this.actions$.pipe(ofType(SchedulesActions.createAiDesignationsSuccess));
  createAiDesignationsFailed$ = this.actions$.pipe(ofType(SchedulesActions.createAiDesignationsFailed));  
  getAiDesignationsNoResultsFound$ = this.actions$.pipe(ofType(SchedulesActions.getAiDesignationsNoResultsFound));
  getAiDesignationsFailed$ = this.actions$.pipe(ofType(SchedulesActions.getAiDesignationsFailed));
  loadSchedulesSuccess$ = this.actions$.pipe(ofType(SchedulesActions.loadSchedulesSuccess));
  loadSchedulesFailed$ = this.actions$.pipe(ofType(SchedulesActions.loadSchedulesFailed));
  schedulesLoaded = this.store.selectSignal(schedulesQuery.getSchedulesLoaded);
  loadingInProgress = this.store.selectSignal(schedulesQuery.getLoadingInProgress);

  getAiDesignations(aiDesignationsOrchestrationRequest: AiDesignationsOrchestrationRequest) {
    this.store.dispatch(
      SchedulesActions.getAiDesignations({ aiDesignationsRequest: aiDesignationsOrchestrationRequest })
    );
  }

  onShowHideAISChedulesPreviewPanelClicked() {
    this.store.dispatch(SchedulesActions.showAISchedulesPreviewPanel());
  }

  scheduleDrawingSelected(drawing: Drawing | null) {
    this.store.dispatch(SchedulesActions.drawingSelected({ drawing }));
  }

  aiDesignationsKeyChanged(scheduleId: string, designationId: string, newKey: string) {
    this.store.dispatch(
      SchedulesActions.aiDesignationKeyChanged({ scheduleId, designationId, newKey })
    );
  }

  aiDesignationsDescriptionChanged(scheduleId: string, designationId: string, newDescription: string) {
    this.store.dispatch(
      SchedulesActions.aiDesignationDescriptionChanged({ scheduleId, designationId, newDescription })
    );
  }

  deleteAllSchedules(){
    this.store.dispatch(SchedulesActions.deleteAllSchedules());
  }

  createAiDesignationsHub(estimateId: string, userId: string) {
    const hub = {
      url: `${this.aiDesignationsSagaHub.url}?userId=${userId}&estimateId=${estimateId}`,
      hubName: this.aiDesignationsSagaHub.hubName,
      automaticReconnect: true,
    };

    this.store.dispatch(createSignalRHub(hub));
  }

  disconnectAiDesignationsHub(estimateId: string, userId: string) {
    const hub = {
      url: `${this.aiDesignationsSagaHub.url}?userId=${userId}&estimateId=${estimateId}`,
      hubName: this.aiDesignationsSagaHub.hubName,
    };

    this.store.dispatch(stopSignalRHub(hub));
  }

  deleteScannedSchedule(drawingId: string, itemId: string) {
    this.store.dispatch(SchedulesActions.deleteScannedSchedule({ drawingId, itemId }));
  }

  createAiDesignationsAndContentList(
    estimateId: string,
    listCategories: string,
    schedules: Array<{
      designations: Designation[];
      contentList: ContentList;
      drawingId: string;
    }>,
  ) {
    this.store.dispatch(
      SchedulesActions.createAiDesignationsAndContentList({ estimateId, listCategories, schedules })
    );
  }

  updateScheduleCategory(scheduleId: string, newCategory: ScheduleCategory) {
    this.store.dispatch(SchedulesActions.updateScheduleCategory({ scheduleId, newCategory }));
  }

  loadSchedules(estimateId: string, listCategories: string[]) {
    this.store.dispatch(SchedulesActions.loadSchedules({ listCategories, estimateId }));
  }

  createSchedulesComplete() {
    this.store.dispatch(SchedulesActions.createSchedulesComplete());
  }

  cancelAllScannedSchedules(itemIds: string[]) {
    this.store.dispatch(SchedulesActions.cancelAllScannedSchedules({ itemIds }));
  }
}