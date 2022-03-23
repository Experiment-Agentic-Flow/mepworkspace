import { Injectable, OnDestroy } from '@angular/core';
import { CoreModule } from '@angular/flex-layout';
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
  private pricingStatusesSubject = new BehaviorSubject<PricingStatuses>(undefined);

  pricingStatuses$ = this.pricingStatusesSubject.asObservable();

  constructor(
    private pricingService: DistributorPricingService,
    private distributorPricingFacade: DistributorPricingFacade,
    private distributorPricingSignalrBuilderService: DistributorPricingSignalrBuilderService
  ) {
    this.distributorPricingFacade.correlationId$
      .pipe(filter((correlationId) => !!correlationId))
      .subscribe((correlationId) => {
        this.createHubConnection(correlationId)
      });

      this.distributorPricingFacade.correlationId$
      .pipe(filter((correlationId) => !correlationId))
      .subscribe(_ => {
        this.stopExistingHubConnection()
      });
  }

  private createHubConnection(correlationId: string) {
    this.hubConnection = this.distributorPricingSignalrBuilderService.createHubConnection(correlationId);
    this.hubConnection
      .start()
      .then(() => {
        Object.keys(PricingStatuses).forEach((key) => {
          this.hubConnection.on(key, () => {
            this.pricingStatusesSubject.next(<PricingStatuses>key);
          });
        });
        this.pricingService.notifyDistributorPricingStatus(correlationId).subscribe();
      })
      .catch(() => {
        this.pricingStatusesSubject.next(undefined);
      });
  }

  private stopExistingHubConnection() {
    if (this.hubConnection) {
      Object.keys(PricingStatuses).forEach((key) => {
        this.hubConnection.off(key);
      });

      this.hubConnection.stop();
      this.pricingStatusesSubject.next(undefined);
    }
  }
}
