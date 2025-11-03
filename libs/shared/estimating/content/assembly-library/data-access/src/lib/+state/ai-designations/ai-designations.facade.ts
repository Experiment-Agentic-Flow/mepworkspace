import { Inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as AiDesignationsActions from './ai-designations.actions';
import { AssembliesPartialState } from '../assemblies.reducer';
import { aiDesignationsQuery } from './ai-designations.selectors';
import { Drawing } from 'libs/shared/estimating/drawings/model/src/lib/models/drawing-model';
import { AiDesignationsOrchestrationRequest } from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { AI_DESIGNATIONS_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/shared/estimating/content/assembly-library/tokens';
import { createSignalRHub, stopSignalRHub } from 'ngrx-signalr-core';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { Actions, ofType } from '@ngrx/effects';

@Injectable({
  providedIn: 'root',
})
export class AiDesignationsFacade {
  constructor(
    protected store: Store<AssembliesPartialState>,
    private actions$: Actions,
    @Inject(AI_DESIGNATIONS_SAGA_HUB_HOST_URI_BASE) private aiDesignationsSagaHub
  ) {}

  aiSchedules$ = this.store.select(aiDesignationsQuery.getAiSchedules);
  showAISchedulesPreviewPanel = this.store.selectSignal(aiDesignationsQuery.getShowAISchedulesPreviewPanel);
  aiSelectedDrawing = this.store.selectSignal(aiDesignationsQuery.getAiSelectedDrawing);
  aiSelectedDrawing$ = this.store.select(aiDesignationsQuery.getAiSelectedDrawing);
  aiSchedules = this.store.selectSignal(aiDesignationsQuery.getAiSchedules);
  aiSchedulesInProgress = this.store.selectSignal(aiDesignationsQuery.getAiSchedulesInProgress);
  createAiDesignationsSuccess$ = this.actions$.pipe(ofType(AiDesignationsActions.createAiDesignationsSuccess));

  getAiDesignations(aiDesignationsOrchestrationRequest: AiDesignationsOrchestrationRequest) {
    this.store.dispatch(
      AiDesignationsActions.orchestrateGetAiDesignations({ aiDesignationsRequest: aiDesignationsOrchestrationRequest })
    );
  }

  onShowHideAISChedulesPreviewPanelClicked() {
    this.store.dispatch(AiDesignationsActions.showAISchedulesPreviewPanel());
  }

  aiDrawingSelected(drawing: Drawing | null) {
    this.store.dispatch(AiDesignationsActions.drawingSelected({ drawing }));
  }

  aiDesignationsDescriptionChanged(scheduleId: string, designationId: string, newDescription: string) {
    this.store.dispatch(
      AiDesignationsActions.aiDesignationDescriptionChanged({ scheduleId, designationId, newDescription })
    );
  }

  deleteAllSchedules(){
    this.store.dispatch(AiDesignationsActions.deleteAllSchedules());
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

  createAiDesignationsCancelled(drawingId) {
    this.store.dispatch(AiDesignationsActions.createAiDesignationsCancelled({ drawingId }));
  }

  createAiDesignationsAndContentList(
    estimateId: string,
    designations: any[],
    contentList: ContentList,
    listCategories: string,
    drawingId: string
  ) {
    this.store.dispatch(
      AiDesignationsActions.createAiDesignationsAndContentList({ estimateId, designations, contentList, listCategories, drawingId })
    );
  }
}
