import { Injectable } from '@angular/core';
import { HubConnection } from '@microsoft/signalr';
import { BehaviorSubject } from 'rxjs';
import { CreateBomSignalrBuilderService } from './create-bom-signalr.service';
import { filter } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class CreateBomSignalRReceiverService {
  private hubConnection: HubConnection;
  public createBomFailedSubject = new BehaviorSubject<string>(undefined);
  public createBomRequest = new BehaviorSubject<string>(undefined);
  public bomResultReceivingSubject = new BehaviorSubject<boolean>(false);
  public bomResultReceivedSubject = new BehaviorSubject<boolean>(false);

  public createBomFailed$ = this.createBomFailedSubject.asObservable();
  public createBomRequest$ = this.createBomRequest.asObservable();
  public bomResultReceived$ = this.bomResultReceivedSubject.asObservable();
  public bomResultReceiving$ = this.bomResultReceivingSubject.asObservable();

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
    this.bomResultReceivedSubject.next(false);
    this.bomResultReceivingSubject.next(true);
    this.hubConnection = this.createBomSignalRService.createHubConnection(mySubscriptionId);
    this.hubConnection
      .start()
      .then(() => {
        this.hubConnection.on('BomDefinitionCompleted', bomId => {
          this.bomResultReceivedSubject.next(true);
          this.bomResultReceivingSubject.next(false);
        });
        this.hubConnection.on('BomDefinitionFailed', reason => {
          this.bomResultReceivedSubject.next(true);
          this.bomResultReceivingSubject.next(false);
        });
      })
      .catch((e) => {
        console.log(e)
        this.createBomFailedSubject.next(undefined);
        this.bomResultReceivedSubject.next(false);
        this.bomResultReceivingSubject.next(false);
    });
  }

  private stopExistingHubConnection(mySubscriptionId: string) {
    if (this.hubConnection) {
      this.hubConnection.off(mySubscriptionId);
      this.hubConnection.stop();
      this.bomResultReceivingSubject.next(undefined);
      this.bomResultReceivedSubject.next(undefined);

    }
  }
}
