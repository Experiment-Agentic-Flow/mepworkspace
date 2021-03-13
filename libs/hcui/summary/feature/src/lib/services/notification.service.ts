import { filter, map, withLatestFrom } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { SummaryNotificationModel } from '../models/summary-notification.model';
import { combineLatest } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  constructor(private summaryFacade: SummaryFacade, private transloco: TranslocoService) { }

  priceUpdateNotification$ = combineLatest([this.summaryFacade.priceUpdateEstimateLineItemsLoaded$, this.summaryFacade.priceUpdateEstimateLineItems$])
    .pipe(
      filter(([isloaded, _]) => !!isloaded),
      map(([_, priceUpdatedEstimateLineItems]) => {
        if (priceUpdatedEstimateLineItems.length > 0) {
          return [
            {
              heading: this.transloco.translate('newSummary.notifications.pricingUpdateHeading'),
              message: `${priceUpdatedEstimateLineItems.length} ${this.transloco.translate(
                'newSummary.notifications.pricingUpdateMessage'
              )}`,
              type: 'info',
              priority: 1,
              isPricingUpdate: true
            } as SummaryNotificationModel,
          ];
        }
        return [];
      })
    );

  missingPriceNotification$ = this.summaryFacade.summaryNotifications$.pipe(
    map((notification) => notification.missingNetPriceCount),
    map((missingPriceCount) => {
      return missingPriceCount
        ? [
          {
            heading: this.transloco.translate('newSummary.notifications.missingPriceHeading'),
            message: `${missingPriceCount} ${this.transloco.translate(
              'newSummary.notifications.missingPriceMessage'
            )}`,
            type: 'warning',
            priority: 2,
            isPricingUpdate: false
          } as SummaryNotificationModel,
        ]
        : [];
    })
  );

  missingLaborNotification$ = this.summaryFacade.summaryNotifications$.pipe(
    map((notification) => notification.missingLaborCount),
    map((missingLaborCount) => {
      return missingLaborCount
        ? [
          {
            heading: this.transloco.translate('newSummary.notifications.missingLaborHeading'),
            message: `${missingLaborCount} ${this.transloco.translate(
              'newSummary.notifications.missingLaborMessage'
            )}`,
            type: 'warning',
            priority: 2,
            isPricingUpdate: false
          } as SummaryNotificationModel,
        ]
        : [];
    })
  );

  missingPriceLaborNotifications$ = this.summaryFacade.summaryNotificationLoaded$.pipe(
    filter((loaded) => !!loaded),
    withLatestFrom(this.missingPriceNotification$, this.missingLaborNotification$),
    map(([_, missingPrice, missingLabor]) => [...missingPrice, ...missingLabor])
  );

  notifications$ = combineLatest([this.priceUpdateNotification$, this.missingPriceLaborNotifications$]).pipe(
    map(([priceUpdate, missingPriceLabor]) =>
      [...priceUpdate, ...missingPriceLabor].sort((n1, n2) => n1.priority - n2.priority)
    )
  );
}
