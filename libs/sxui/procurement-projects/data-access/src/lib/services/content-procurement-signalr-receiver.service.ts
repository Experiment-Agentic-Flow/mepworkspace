import { Injectable } from '@angular/core';
import { HubConnection } from '@microsoft/signalr';
import { Subject } from 'rxjs';
import { ContentProcurementSignalrService } from './content-procurement-signalr.service';
import { filter } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class ContentProcurementSignalrReceiverService {
  private hubConnection: HubConnection;
  private subscriptionId: string;
  private signalRConnectedSubject = new Subject<boolean>();

  public createBomSuccessSubject = new Subject<string>();
  public createBomFailedSubject = new Subject<string>();
  public createBomProgressUpdatedSubject = new Subject<number>();
  public deleteOrderCompletedSubject = new Subject<boolean>();
  public createBomRequest = new Subject<string>();

  public createBomSuccess$ = this.createBomSuccessSubject.asObservable();
  public createBomFailed$ = this.createBomFailedSubject.asObservable();
  public createBomProgressUpdated$ = this.createBomProgressUpdatedSubject.asObservable();
  public deleteOrderCompleted$ = this.deleteOrderCompletedSubject.asObservable();
  public createBomRequest$ = this.createBomRequest.asObservable();
  public signalRConnected$ = this.signalRConnectedSubject.asObservable();

  constructor(
    private createBomSignalRService: ContentProcurementSignalrService
  ) {
    this.createBomRequest$
    .pipe(filter((mySubscriptionId) => !!mySubscriptionId))
    .subscribe((mySubscriptionId) => {
      this.createHubConnection(mySubscriptionId)
    });

    this.createBomRequest$
    .pipe(filter((mySubscriptionId) => !mySubscriptionId))
    .subscribe(_ =>  {
      this.stopExistingHubConnection(this.subscriptionId)
    });
  }

  public createHubConnection(mySubscriptionId: string) {
    this.subscriptionId = mySubscriptionId;

    this.hubConnection = this.createBomSignalRService.createHubConnection(mySubscriptionId);
    this.hubConnection
      .start()
      .then(() => {
        this.hubConnection.on('BomDefinitionProgressUpdated', progress =>{
          this.createBomProgressUpdatedSubject.next(progress);
        });
        this.hubConnection.on('BomDefinitionCompleted', bomId => {
          this.createBomSuccessSubject.next(bomId);
        });
        this.hubConnection.on('BomDefinitionFailed', reason => {
          this.createBomFailedSubject.next(reason);
        });
        this.hubConnection.on('DeleteOrderCompleted', () => {
          this.deleteOrderCompletedSubject.next(true);
        });
        this.signalRConnectedSubject.next(true);
      })
      .catch((e) => {
        console.log(e);
        this.signalRConnectedSubject.next(false);
        this.createBomProgressUpdatedSubject.next(undefined);
        this.createBomSuccessSubject.next(undefined);
        this.createBomFailedSubject.next(undefined);
        this.deleteOrderCompletedSubject.next(false);
    });
  }

  public stopExistingHubConnection(mySubscriptionId: string) {
    if (this.hubConnection) {
      this.hubConnection.off(mySubscriptionId);
      this.hubConnection.stop();
      this.signalRConnectedSubject.next(false);
    }
  }
}
