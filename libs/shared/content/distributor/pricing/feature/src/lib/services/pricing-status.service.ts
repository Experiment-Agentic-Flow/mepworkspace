import { Injectable, OnDestroy } from '@angular/core';
import {
  DistributorPricingFacade,
  DistributorPricingSignalrBuilderService,
} from '@hcworkspace/shared/content/distributor/pricing/data-access';
import { PricingStatuses } from '@hcworkspace/shared/content/distributor/pricing/model';
import { HubConnection } from '@microsoft/signalr';
import { BehaviorSubject } from 'rxjs';
import { filter } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class PricingStatusService implements OnDestroy {
  private hubConnection: HubConnection;
  private pricingStatusesSubject = new BehaviorSubject<PricingStatuses>(undefined);

  pricingStatuses$ = this.pricingStatusesSubject.asObservable();

  constructor(
    private distributorPricingFacade: DistributorPricingFacade,
    private distributorPricingSignalrBuilderService: DistributorPricingSignalrBuilderService
  ) {
    this.distributorPricingFacade.correlationId$
      .pipe(filter((correlationId) => !!correlationId))
      .subscribe((correlationId) => this.createHubConnection(correlationId));
  }

  private createHubConnection(correlationId: string) {
    this.stopHubConnection();

    this.hubConnection = this.distributorPricingSignalrBuilderService.createHubConnection(correlationId);
    this.hubConnection
      .start()
      .then(() => {
        Object.keys(PricingStatuses).forEach((key) => {
          this.hubConnection.on(key, () => {
            this.pricingStatusesSubject.next(<PricingStatuses>key);
          });
        });
      })
      .catch(() => {
        this.pricingStatusesSubject.next(undefined);
      });
  }

  private stopHubConnection() {
    if (this.hubConnection) {
      Object.keys(PricingStatuses).forEach((key) => {
        this.hubConnection.off(key);
      });

      this.hubConnection.stop();
      this.pricingStatusesSubject.next(undefined);
    }
  }

  ngOnDestroy(): void {
    this.stopHubConnection();
  }
}
