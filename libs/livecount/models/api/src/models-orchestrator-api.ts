import { Signal } from '@angular/core';

export abstract class ModelsOrchestratorApi {
  abstract transactionIdSignal: Signal<string>;
  abstract createHubConnection(estimateId: string, userId: string, transactionId: string);
  abstract disconnectHub(estimateId: string, userId: string, transactionId: string);
}
