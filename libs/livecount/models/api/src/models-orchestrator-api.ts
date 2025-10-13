import { Signal } from '@angular/core';

export abstract class ModelsOrchestratorApi {
  abstract transactionIdSignal: Signal<string>;
  abstract notificationGroupIdSignal: Signal<string>;
  abstract createHubConnection(userId: string, transactionId: string);
  abstract disconnectHub(userId: string, transactionId: string);
}