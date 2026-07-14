import { inject, Injectable, signal, Signal } from '@angular/core';
import { TAKEOFF_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/hcui/takeoff/orchestrator/tokens';
import { AnnotationGroup, TakeoffAnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { TakeoffOrchestratorApi } from '@hcworkspace/takeoff/orchestrator/api';
import { Store } from '@ngrx/store';
import { createSignalRHub, stopSignalRHub } from 'ngrx-signalr-core';
import { map } from 'rxjs';
import { TakeoffOrchestratorFacade } from '../+state/takeoff-orchestrator.facade';
import { TakeoffOrchestratorPartialState } from '../+state/takeoff-orchestrator.reducer';
import { takeoffOrchestratorQuery } from '../+state/takeoff-orchestrator.selectors';

/**
 * `TakeoffOrchestratorApiService`
 * Implements the TakeoffOrchestratorApi interface that provides access to takeoff orchestrator related state and operations
 *
 */
@Injectable({
  providedIn: 'root',
})
export class TakeoffOrchestratorApiService implements TakeoffOrchestratorApi {
  transactionIdSignal: Signal<string>;

  private takeoffSagaHub = inject(TAKEOFF_SAGA_HUB_HOST_URI_BASE) as { url: string; hubName: string };
  private store = inject(Store) as Store<TakeoffOrchestratorPartialState>;
  private takeoffOrchestratorFacade = inject(TakeoffOrchestratorFacade);

  linkSuccessResult$ = this.store.select(takeoffOrchestratorQuery.getLinkSuccessResult);
  isDeleteTakeoffSuccessfully$ = this.store.select(takeoffOrchestratorQuery.getDeleteTakeoffSuccessResult);
  deleteErrorInformation$ = this.store.select(takeoffOrchestratorQuery.getDeleteErrorInformation);
  linkErrorInformation$ = this.takeoffOrchestratorFacade.linkErrorInformation$.pipe(map(() => {}));
  unlinkErrorInformation$ = this.takeoffOrchestratorFacade.unlinkErrorInformation$.pipe(map(() => {}));
  isUnlinkedSuccessfully$ = this.store.select(takeoffOrchestratorQuery.getUnlinkSuccessResult);

  createTakeoffHubConnection(estimateId: string, userId: string, transactionId: string) {
    const hub = {
      url: `${this.takeoffSagaHub.url}?estimateId=${estimateId}&userId=${userId}&transactionId=${transactionId}`,
      hubName: this.takeoffSagaHub.hubName,
      automaticReconnect: true,
    };

    this.transactionIdSignal = signal(transactionId);

    this.store.dispatch(createSignalRHub(hub));
  }

  disconnectTakeoffHub(estimateId: string, userId: string, transactionId: string) {
    const hub = {
      url: `${this.takeoffSagaHub.url}?estimateId=${estimateId}&userId=${userId}&transactionId=${transactionId}`,
      hubName: this.takeoffSagaHub.hubName,
    };

    this.transactionIdSignal = signal('');

    this.store.dispatch(stopSignalRHub(hub));
  }

  startDeleteTakeoff(deleteItems: {
    estimateLineItemIdList: string[];
    annotationGroupIdList: string[];
    estimateId: string;
  }) {
    this.takeoffOrchestratorFacade.startDeleteTakeoff(deleteItems);
  }

  unlinkLineItemAnnotation(unlinkItem: { estimateLineItemId: string; estimateId: string; annotationGroupId: string }) {
    this.takeoffOrchestratorFacade.unlinkLineItemAnnotation(unlinkItem);
  }

  linkLineItemAnnotation(linkItem: {
    estimateLineItemId: string;
    measurementId: string;
    estimateId: string;
    count: number;
    length: number;
    itemDescription: string;
    annotationSourceName: string;
    drawingId: string;
    annotationGroupsToSave?: AnnotationGroup[];
  }) {
    this.takeoffOrchestratorFacade.linkLineItemAnnotation(linkItem);
  }
  
  setTakeoffAnnotationGroups(annotationGroups: TakeoffAnnotationGroup[]) {
    this.takeoffOrchestratorFacade.setTakeoffAnnotationGroups(annotationGroups);
  }
}
