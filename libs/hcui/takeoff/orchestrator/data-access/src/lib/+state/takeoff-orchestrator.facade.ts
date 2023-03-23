import { Inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { createSignalRHub, stopSignalRHub, findHub } from 'ngrx-signalr-core';
import { TakeoffOrchestratorConfig } from '../config/takeoff-orchestrator.config';
import { TakeoffOrchestratorPartialState } from './takeoff-orchestrator.reducer';
import * as TakeoffOrchestratorActions from './takeoff-orchestrator.actions';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

export const ngrxSignalr = {
  createSignalRHub,
  stopSignalRHub,
  findHub
};

@Injectable({
  providedIn: 'root',
})
export class TakeoffOrchestratorFacade {
  constructor(
    @Inject(TakeoffOrchestratorConfig) private takeoffOrchestratorConfig: TakeoffOrchestratorConfig,
    private store: Store<TakeoffOrchestratorPartialState>
  ) {}

  createTakeoffHubConnection(estimateId: string, userId: string) {
    const hub = {
      url: `${this.takeoffOrchestratorConfig.takeoffSagaHubConfig.url}?estimateId=${estimateId}&userId=${userId}`,
      hubName: this.takeoffOrchestratorConfig.takeoffSagaHubConfig.hubName,
    };
    this.store.dispatch(ngrxSignalr.createSignalRHub(hub));
  }

  disconnectTakeoffHub(estimateId: string, userId: string) {
    const hub = {
      url: `${this.takeoffOrchestratorConfig.takeoffSagaHubConfig.url}?estimateId=${estimateId}&userId=${userId}`,
      hubName: this.takeoffOrchestratorConfig.takeoffSagaHubConfig.hubName,
    };
    const signalRHub = ngrxSignalr.findHub(hub);
    signalRHub.off('CreateLineItemsAnnotationCompleted');
    signalRHub.off('CreateLineItemsAnnotationError');
    this.store.dispatch(ngrxSignalr.stopSignalRHub(hub));
  }

  saveTakeoff(lineItems: EstimateLineItem[], annotationGroup: AnnotationGroup) {
    this.store.dispatch(
      TakeoffOrchestratorActions.saveTakeoff({ lineItems: lineItems, annotationGroup: annotationGroup })
    );
  }

  unlinkAnnotation(lineItems: EstimateLineItem[], annotationGroup: AnnotationGroup) {
    this.store.dispatch(TakeoffOrchestratorActions.unlinkAnnotation({ lineItems, annotationGroup }));
  }
}
