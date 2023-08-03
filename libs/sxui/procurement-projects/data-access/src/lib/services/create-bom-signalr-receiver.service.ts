import { Injectable } from '@angular/core';
import { HubConnection } from '@microsoft/signalr';
import { BehaviorSubject } from 'rxjs';
import { CreateBomSignalrBuilderService } from './create-bom-signalr.service';
import { filter } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class CreateBomSignalRReceiverService {
  private hubConnection: HubConnection;
  public createBomSuccessSubject = new BehaviorSubject<boolean>(undefined);
  public createBomFailedSubject = new BehaviorSubject<string>(undefined);
  public createBomRequest = new BehaviorSubject<string>(undefined);
  public bomResultReceivingSubject = new BehaviorSubject<boolean>(false);

  public createBomSuccess$ = this.createBomSuccessSubject.asObservable();
  public createBomFailed$ = this.createBomFailedSubject.asObservable();
  public createBomRequest$ = this.createBomRequest.asObservable();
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
    this.bomResultReceivingSubject.next(true);
    this.hubConnection = this.createBomSignalRService.createHubConnection(mySubscriptionId);
    this.hubConnection
      .start()
      .then(() => {
        this.hubConnection.on('BomDefinitionCompleted', bomId => {
          this.createBomSuccessSubject.next(bomId);
          this.bomResultReceivingSubject.next(false);
        });
        this.hubConnection.on('BomDefinitionFailed', reason => {
          this.createBomFailedSubject.next(reason);
          this.bomResultReceivingSubject.next(false);
        });
      })
      .catch((e) => {
        console.log(e)
        this.createBomSuccessSubject.next(undefined);
        this.createBomFailedSubject.next(undefined);
        this.bomResultReceivingSubject.next(false);
    });
  }

  private stopExistingHubConnection(mySubscriptionId: string) {
    if (this.hubConnection) {
      this.hubConnection.off(mySubscriptionId);
      this.hubConnection.stop();
      this.createBomSuccessSubject.next(undefined);
      this.createBomFailedSubject.next(undefined);
      this.bomResultReceivingSubject.next(undefined);
    }
  }
}
