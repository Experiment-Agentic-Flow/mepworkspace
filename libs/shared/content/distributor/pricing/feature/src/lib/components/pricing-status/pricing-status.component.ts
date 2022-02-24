import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { take } from 'rxjs/operators';
import { HubConnection } from '@microsoft/signalr';
import {
  DistributorPricingFacade,
  DistributorPricingService,
  DistributorPricingSignalrBuilderService,
} from '@hcworkspace/shared/content/distributor/pricing/data-access';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-pricing-status',
  templateUrl: './pricing-status.component.html',
  styleUrls: ['./pricing-status.component.scss'],
})
export class PricingStatusComponent implements OnInit, OnDestroy {
  statusHeading = '';
  statusMessage = '';
  @Output() hidden = new EventEmitter<boolean>();

  isVisible$: Observable<boolean>;
  correlationId: string;
  private hubConnection: HubConnection;

  // Messages displayed for a status can also be configured internally
  private pricingStatuses = [
    {
      methodName: 'DistributorPricesRequested',
      translation: { headerKey: 'priceReceivingHeader', messageKey: 'priceReceivingMessage' },
    },
    {
      methodName: 'DistributorPricesReceived',
      translation: { headerKey: 'priceReceivingHeader', messageKey: 'priceReceivingMessage' },
      isSuccess: true,
      isHide: true,
    },
    {
      methodName: 'AcceptedItemPricesPublished',
      translation: { headerKey: 'updatingPricingHeader', messageKey: 'updatingPricingMessage' },
    },
    {
      methodName: 'ItemPriceUpdatesApplied',
      translation: { headerKey: 'updatingPricingHeader', messageKey: 'updatingPricingMessage' },
      isFinal: true,
      isSuccess: true,
      isHide: true,
    },
  ];
  private isVisibleSubject = new BehaviorSubject(false);

  constructor(
    private distributorPricingSignalrBuilderService: DistributorPricingSignalrBuilderService,
    private distributorPricingFacade: DistributorPricingFacade,
    private distributorPricingService: DistributorPricingService,
    private translocoService: TranslocoService
  ) {
    this.distributorPricingFacade.correlationId$.pipe(take(1)).subscribe((correlationId) => {
      this.correlationId = correlationId;
      if (this.correlationId) {
        this.isVisibleSubject.next(true);
        this.initializeHubConnection();
      }
    });
  }

  ngOnDestroy() {
    if (this.hubConnection) {
      this.pricingStatuses.forEach((status) => {
        this.hubConnection.off(status.methodName);
      });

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

        this.pricingStatuses.forEach((status) => {
          this.statusHeading = this.translocoService.translate(
            `distributorPricing.pricingStatus.${status.translation?.headerKey}`
          );
          this.statusMessage = this.translocoService.translate(
            `distributorPricing.pricingStatus.${status.translation?.messageKey}`
          );

          this.hubConnection.on(status.methodName, () => {
            this.isVisibleSubject.next(true);
            if (status.isFinal) {
              this.distributorPricingFacade.pricingRequestCompleted();
            }
            if (status.isHide) {
              this.hideStatus(status.isSuccess);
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
