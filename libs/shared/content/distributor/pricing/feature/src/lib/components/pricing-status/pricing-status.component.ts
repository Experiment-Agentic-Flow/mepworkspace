import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { take } from 'rxjs/operators';
import { HubConnection } from '@aspnet/signalr';
import {
  DistributorPricingFacade,
  DistributorPricingService,
  DistributorPricingSignalrBuilderService,
} from '@hcworkspace/shared/content/distributor/pricing/data-access';

@Component({
  selector: 'mep-pricing-status',
  templateUrl: './pricing-status.component.html',
  styleUrls: ['./pricing-status.component.scss'],
})
export class PricingStatusComponent implements OnInit, OnDestroy {
  @Input() methodName = '';
  @Input() statusHeading = '';
  @Input() statusMessage = '';
  @Output() hidden = new EventEmitter<boolean>();

  isVisible$: Observable<boolean>;
  correlationId: string;
  private hubConnection: HubConnection;

  // Messages should at some point be configured internally as part of notifications
  private pricingNotifications = [
    { methodName: 'DistributorPricesRequested', isFinal: false },
    { methodName: 'DistributorPricesReceived', isFinal: true, isSuccess: true },
    { methodName: 'AcceptedItemPricesPublished', isFinal: false },
    { methodName: 'ItemPriceUpdatesApplied', isFinal: true, isSuccess: true },
  ];
  private isVisibleSubject = new BehaviorSubject(false);

  constructor(
    private distributorPricingSignalrBuilderService: DistributorPricingSignalrBuilderService,
    private distributorPricingFacade: DistributorPricingFacade,
    private distributorPricingService: DistributorPricingService
  ) {
    this.distributorPricingFacade.correlationId$.pipe(take(1)).subscribe((correlationId) => {
      this.correlationId = correlationId;
      if (this.correlationId) {
        try {
          this.isVisibleSubject.next(true);
          this.initializeHubConnection();
        } catch (error) {
          this.hideStatus(false);
          throw error;
        }
      }
    });
  }

  ngOnDestroy() {
    if (this.hubConnection) {
      this.hubConnection.off(this.methodName);
      this.hubConnection.stop();
    }
  }

  ngOnInit() {
    this.isVisible$ = this.isVisibleSubject.asObservable();
  }

  private initializeHubConnection() {
    this.hubConnection = this.distributorPricingSignalrBuilderService.createHubConnection(this.correlationId);
    this.hubConnection
      .start()
      .then(() => {
        this.distributorPricingService.notifyDistributorPricingStatus(this.correlationId).subscribe();

        this.pricingNotifications.forEach((notification) => {
          this.hubConnection.on(notification.methodName, () => {
            this.isVisibleSubject.next(true);
            if (notification.isFinal) {
              this.distributorPricingFacade.pricingRequestCompleted();
              this.hideStatus(notification.isSuccess);
            }
          });
        });
      })
      .catch(() => {
        this.hideStatus(false);
      });
  }

  private hideStatus(isSuccess: boolean) {
    this.isVisibleSubject.next(false);
    this.hidden.emit(isSuccess);
  }
}
