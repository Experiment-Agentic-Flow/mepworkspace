import { Injectable } from '@angular/core';
import {
  DistributorPricingFacade,
  DistributorPricingService,
  DistributorPricingSignalrBuilderService,
} from '@hcworkspace/shared/content/distributor/pricing/data-access';
import { PricingStatuses } from '@hcworkspace/shared/content/distributor/pricing/model';
import { HubConnection } from '@microsoft/signalr';
import { BehaviorSubject } from 'rxjs';
import { filter } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class PricingStatusService {
  private hubConnection: HubConnection;
  private pricingStatusesSubject = new BehaviorSubject<[PricingStatuses, any]>([undefined, undefined]);

  pricingStatuses$ = this.pricingStatusesSubject.asObservable();

  constructor(
    private pricingService: DistributorPricingService,
    private distributorPricingFacade: DistributorPricingFacade,
    private distributorPricingSignalrBuilderService: DistributorPricingSignalrBuilderService
  ) {
    this.distributorPricingFacade.pricingRequestId$
      .pipe(filter((pricingRequestId) => !!pricingRequestId))
      .subscribe((pricingRequestId) => {
        this.createHubConnection(pricingRequestId)
      });

    this.distributorPricingFacade.pricingRequestId$
      .pipe(filter((pricingRequestId) => !pricingRequestId))
      .subscribe(_ => {
        this.stopExistingHubConnection()
      });
  }

  private createHubConnection(pricingRequestId: string) {
    this.hubConnection = this.distributorPricingSignalrBuilderService.createHubConnection(pricingRequestId);
    this.hubConnection
      .start()
      .then(() => {
        Object.keys(PricingStatuses).forEach((key) => {
          this.hubConnection.on(key, (arg) => {
            this.pricingStatusesSubject.next([<PricingStatuses>key, arg]);
          });
        });
        this.pricingService.notifyDistributorPricingStatus(pricingRequestId).subscribe();
      })
      .catch(() => {
        this.pricingStatusesSubject.next([undefined, undefined]);
      });
  }

  private stopExistingHubConnection() {
    if (this.hubConnection) {
      Object.keys(PricingStatuses).forEach((key) => {
        this.hubConnection.off(key);
      });

      this.hubConnection.stop();
      this.pricingStatusesSubject.next([undefined, undefined]);
    }
  }
}
