import { Injectable } from '@angular/core';
import { HubConnection } from '@microsoft/signalr';
import { BehaviorSubject } from 'rxjs';
import { CreateBomSignalrBuilderService } from './create-bom-signalr.service';
import { filter } from 'rxjs/operators';
import { SxuiProjectsFacade } from '../+state/projects.facade';

@Injectable({ providedIn: 'root' })
export class CreateBomSignalRReceiverService {
  private hubConnection: HubConnection;
  private createBomSuccessfulSubject = new BehaviorSubject<string>(undefined);
  private createBomFailedSubject = new BehaviorSubject<string>(undefined);
  public createBomRequest = new BehaviorSubject<string>(undefined);

  public createBomSuccessful$ = this.createBomSuccessfulSubject.asObservable();
  public createBomFailed$ = this.createBomFailedSubject.asObservable();
  public createBomRequest$ = this.createBomRequest.asObservable();

  constructor(
    private createBomSignalRService: CreateBomSignalrBuilderService
  ) {
    this.createBomRequest$
    .pipe(filter((mySubscriptionId) => !!mySubscriptionId))
    .subscribe((mySubscriptionId) => {
      this.createHubConnection(mySubscriptionId)
    });

    this.createBomRequest$
    .pipe(filter((mySubscriptionId) => !mySubscriptionId))
    .subscribe((mySubscriptionId) =>  {
      this.stopExistingHubConnection(mySubscriptionId)
    });
}

private createHubConnection(mySubscriptionId: string) {
  this.hubConnection = this.createBomSignalRService.createHubConnection(mySubscriptionId);
  this.hubConnection
    .start()
    .then(() => {
      this.hubConnection.on('BomDefinitionCompleted', bomId => {
        this.createBomSuccessfulSubject.next(bomId);
      });
      this.hubConnection.on('BomDefinitionFailed', reason => {
        this.createBomFailedSubject.next(reason);
      });
    })
    .catch(() => {
      this.createBomSuccessfulSubject.next(undefined);
      this.createBomFailedSubject.next(undefined);
    });
}

private stopExistingHubConnection(mySubscriptionId: string) {
  if (this.hubConnection) {
    this.hubConnection.off(mySubscriptionId);

    this.hubConnection.stop();
    this.createBomSuccessfulSubject.next(undefined);
  }
}
}
