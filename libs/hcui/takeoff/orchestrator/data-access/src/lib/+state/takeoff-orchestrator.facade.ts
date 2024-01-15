import { Inject, Injectable } from '@angular/core';
import { AnnotationGroup, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Store } from '@ngrx/store';
import { createSignalRHub, findHub, stopSignalRHub } from 'ngrx-signalr-core';
import { TakeoffOrchestratorConfig } from '../config/takeoff-orchestrator.config';
import * as TakeoffOrchestratorActions from './takeoff-orchestrator.actions';
import { TakeoffOrchestratorPartialState } from './takeoff-orchestrator.reducer';
import { takeoffOrchestratorQuery } from './takeoff-orchestrator.selectors';

export const ngrxSignalr = {
  createSignalRHub,
  stopSignalRHub,
  findHub,
};

@Injectable({
  providedIn: 'root',
})
export class TakeoffOrchestratorFacade {
  isUnlinkedSuccessfully$ = this.store.select(takeoffOrchestratorQuery.getUnlinkSuccessResult);
  linkSuccessResult$ = this.store.select(takeoffOrchestratorQuery.getLinkSuccessResult);
  linkErrorInformation$ = this.store.select(takeoffOrchestratorQuery.getLinkErrorInformation);
  isDeleteTakeoffSuccessfully$ = this.store.select(takeoffOrchestratorQuery.getDeleteTakeoffSuccessResult);
  unlinkErrorInformation$ = this.store.select(takeoffOrchestratorQuery.getUnlinkErrorInformation);
  deleteErrorInformation$ = this.store.select(takeoffOrchestratorQuery.getDeleteErrorInformation);
  updateScaleInformation$ = this.store.select(takeoffOrchestratorQuery.getUpdateScaleInformation);

  constructor(
    @Inject(TakeoffOrchestratorConfig) private takeoffOrchestratorConfig: TakeoffOrchestratorConfig,
    private store: Store<TakeoffOrchestratorPartialState>
  ) {}

  createTakeoffHubConnection(estimateId: string, userId: string) {
    const hub = {
      url: `${this.takeoffOrchestratorConfig.takeoffSagaHubConfig.url}?estimateId=${estimateId}&userId=${userId}`,
      hubName: this.takeoffOrchestratorConfig.takeoffSagaHubConfig.hubName,
      automaticReconnect: true,
    };
    this.store.dispatch(ngrxSignalr.createSignalRHub(hub));
  }

  disconnectTakeoffHub(estimateId: string, userId: string) {
    const hub = {
      url: `${this.takeoffOrchestratorConfig.takeoffSagaHubConfig.url}?estimateId=${estimateId}&userId=${userId}`,
      hubName: this.takeoffOrchestratorConfig.takeoffSagaHubConfig.hubName,
    };
    this.store.dispatch(ngrxSignalr.stopSignalRHub(hub));
  }

  createLineItemsAnnotations(lineItems: EstimateLineItem[], annotationGroup: AnnotationGroup) {
    this.store.dispatch(
      TakeoffOrchestratorActions.createLineItemsAnnotations({ lineItems: lineItems, annotationGroup: annotationGroup })
    );
  }

  unlinkLineItemAnnotation(unlinkItem: { estimateLineItemId: string; estimateId: string; annotationGroupId: string }) {
    this.store.dispatch(TakeoffOrchestratorActions.unlinkLineItemAnnotation({ unlinkItem }));
  }

  showLinkLineItemSnackbar(selectedLineItemId: string, itemDescription: string, lineItemType: AnnotationGroupType) {
    this.store.dispatch(
      TakeoffOrchestratorActions.showLinkLineItemSnackbar({
        selectedLineItemId,
        itemDescription,
        lineItemType,
      })
    );
  }

  linkLineItemAnnotation(linkItem: {
    estimateLineItemId: string;
    annotationGroupId: string;
    count: number;
    length: number;
    estimateId: string;
    itemDescription: string;
    annotationSourceName: string;
  }) {
    this.store.dispatch(TakeoffOrchestratorActions.linkLineItemAnnotation({ linkItem }));
  }

  startDeleteTakeoff(deleteItem: { estimateLineItemId: string; annotationGroupId: string; estimateId: string }) {
    this.store.dispatch(TakeoffOrchestratorActions.startDeleteTakeoff({ deleteItem: deleteItem }));
  }

  updateScale(drawingId: string, scaleMultiplierRatio: number) {
    this.store.dispatch(
      TakeoffOrchestratorActions.updateScale({ drawingId: drawingId, scaleMultiplierRatio: scaleMultiplierRatio })
    );
  }

  deleteLineItem(estimateLineItemId: string, estimateLineItemDescription: string) {
    this.store.dispatch(TakeoffOrchestratorActions.deleteLineItem({ estimateLineItemId, estimateLineItemDescription }));
  }
}
