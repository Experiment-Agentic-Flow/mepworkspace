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

  public createBomSuccessful$ = this.createBomSuccessfulSubject.asObservable();
  public createBomFailed$ = this.createBomFailedSubject.asObservable();

  constructor(
    private projectsFacade: SxuiProjectsFacade,
    private createBomSignalRService: CreateBomSignalrBuilderService
  ) {
    this.projectsFacade.mySubscriptionId$
    .pipe(filter((mySubscriptionId) => !!mySubscriptionId))
    .subscribe((mySubscriptionId) => {
      this.createHubConnection(mySubscriptionId)
    });

    this.projectsFacade.mySubscriptionId$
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
      this.hubConnection.on('BomDefinitionCompleted', content => {
        console.log('bom succesfully created!')
        this.createBomSuccessfulSubject.next(content);
      });
      this.hubConnection.on('BomDefinitionFailed', content => {
        console.log('bom succesfully failed!');
        this.createBomFailedSubject.next(content);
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
