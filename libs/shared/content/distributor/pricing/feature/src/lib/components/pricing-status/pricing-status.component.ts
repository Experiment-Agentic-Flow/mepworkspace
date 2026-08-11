import { Component, EventEmitter, OnDestroy, OnInit, Output, ChangeDetectionStrategy } from '@angular/core';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { DistributorPricingFacade } from '@hcworkspace/shared/content/distributor/pricing/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { PricingStatuses } from '@hcworkspace/shared/content/distributor/pricing/model';
import { PricingStatusService } from '../../services/pricing-status.service';

@Component({
  selector: 'mep-pricing-status',
  templateUrl: './pricing-status.component.html',
  styleUrls: ['./pricing-status.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class PricingStatusComponent implements OnInit, OnDestroy {
  statusHeading = '';
  statusMessage = '';
  isProgressBarVisible = false;
  progressBarValue = 0;
  progressMessage = '';
  id: string;

  isVisible$: Observable<boolean>;
  @Output() hidden = new EventEmitter<{ isSuccess: boolean; isPartialSuccess: boolean; isFinal: boolean }>();

  private readonly pricingStatuses;
  private isVisibleSubject = new BehaviorSubject(false);
  private unsubscribe$ = new Subject<void>();

  constructor(
    private pricingStatusService: PricingStatusService,
    private translocoService: TranslocoService,
    private distributorPricingFacade: DistributorPricingFacade
  ) {
    this.pricingStatuses = this.setupStatuses();
  }

  ngOnInit() {
    this.isVisible$ = this.isVisibleSubject.asObservable();
    this.pricingStatusService.pricingStatuses$
      .pipe(
        map(([status, arg]) => [
          status ? this.pricingStatuses.find((pricingStatus) => pricingStatus.status === status) : undefined,
          arg,
        ]),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(([pricingStatus, arg]) => {
        if (pricingStatus) {
          this.isVisibleSubject.next(true);
          this.id = pricingStatus.id;
          this.isProgressBarVisible = pricingStatus.isProgressBarVisible ?? false;

          if (pricingStatus.isProgressUpdated) {
            this.progressBarValue = arg;

            if (arg !== 100) {
              this.progressMessage = `${arg} %`;
            } else {
              this.progressMessage = this.translocoService.translate('distributorPricing.pricingStatus.complete');
            }
          }

          this.statusHeading = this.translocoService.translate(
            `distributorPricing.pricingStatus.${pricingStatus.translation.headerKey}`
          );
          this.statusMessage = this.translocoService.translate(
            `distributorPricing.pricingStatus.${pricingStatus.translation.messageKey}`
          );

          if (pricingStatus.isFinal) {
            this.distributorPricingFacade.pricingRequestCompleted();
          }
          if (pricingStatus.isHide) {
            this.hideStatus(pricingStatus.isSuccess, pricingStatus.isPartialSuccess, pricingStatus.isFinal);
          }
        } else {
          this.isVisibleSubject.next(false);
        }
      });
  }

  private hideStatus(isSuccess: boolean, isPartialSuccess: boolean, isFinal: boolean) {
    this.isVisibleSubject.next(false);
    this.hidden.emit({ isSuccess, isPartialSuccess, isFinal });
  }

  private setupStatuses() {
    return [
      {
        id: 'runningPricing',
        status: PricingStatuses.DistributorPricesRequested,
        translation: { headerKey: 'priceReceivingHeader', messageKey: 'priceReceivingMessage' },
        isProgressBarVisible: true,
      },
      {
        id: 'runningPricingProgressUpdated',
        status: PricingStatuses.DistributorPricesReceivedProgressUpdated,
        translation: { headerKey: 'priceReceivingHeader', messageKey: 'priceReceivingMessage' },
        isProgressBarVisible: true,
        isProgressUpdated: true,
      },
      {
        id: 'pricesReceived',
        status: PricingStatuses.DistributorPricesReceived,
        translation: { headerKey: 'priceReceivingHeader', messageKey: 'priceReceivingMessage' },
        isFinal: false,
        isSuccess: true,
        isHide: true,
      },
      {
        id: 'updatingPricing',
        status: PricingStatuses.AcceptedItemPricesPublished,
        translation: { headerKey: 'updatingPricingHeader', messageKey: 'updatingPricingMessage' },
      },
      {
        id: 'updatesApplied',
        status: PricingStatuses.ItemPriceUpdatesApplied,
        translation: { headerKey: 'updatingPricingHeader', messageKey: 'updatingPricingMessage' },
        isFinal: true,
        isSuccess: true,
        isHide: true,
      },
      {
        id: 'partialApplied',
        status: PricingStatuses.ItemPriceUpdatesPartiallyApplied,
        translation: { headerKey: '', messageKey: '' },
        isFinal: true,
        isSuccess: false,
        isPartialSuccess: true,
        isHide: true,
      },
      {
        id: 'updatesExpired',
        status: PricingStatuses.ItemPriceUpdatesExpired,
        translation: { headerKey: '', messageKey: '' },
        isFinal: true,
        isSuccess: false,
        isHide: true,
      },
      {
        id: 'updatesFailed',
        status: PricingStatuses.ItemPriceUpdatesFailed,
        translation: { headerKey: '', messageKey: '' },
        isFinal: true,
        isSuccess: false,
        isHide: true,
      },
    ];
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
