import { Signal } from '@angular/core';

export abstract class TakeoffOrchestratorApi {
  abstract transactionIdSignal: Signal<string>;
  abstract createTakeoffHubConnection(estimateId: string, userId: string, transactionId: string);
  abstract disconnectTakeoffHub(estimateId: string, userId: string, transactionId: string);
}
