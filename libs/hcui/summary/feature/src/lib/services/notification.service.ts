import { filter, map, withLatestFrom } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { combineLatest } from 'rxjs';
import { SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { SummaryNotificationModel } from '../models/summary-notification.model';
import { NotificationViewMenuModel } from '@hcworkspace/hcui/shared/ui';

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  constructor(private summaryFacade: SummaryFacade, private transloco: TranslocoService) { }

  priceUpdateNotification$ = this.summaryFacade.priceUpdateEstimateLineItemsLoaded$.pipe(
    filter((isLoaded) => !!isLoaded),
    withLatestFrom(this.summaryFacade.priceUpdateEstimateLineItems$),
    map(([_, priceUpdatedEstimateLineItems]) => {
      if (priceUpdatedEstimateLineItems.length > 0) {
        return [
          {
            controlName: 'priceUpdateNotification',
            heading: this.transloco.translate('newSummary.notifications.pricingUpdateHeading'),
            message: `${priceUpdatedEstimateLineItems.length} ${this.transloco.translate(
              'newSummary.notifications.pricingUpdateMessage'
            )}`,
            type: 'info',
            priority: 1,
            showViewButton: true,
            //!!! TODO: Localize View & Update All button text
            viewMenuItems: this.buildViewMenu(false), //!!! TODO: Need to pass existing view flag
            showUpdateAllButton: true,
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
            controlName: 'missingPriceNotification',
            heading: this.transloco.translate('newSummary.notifications.missingPriceHeading'),
            message: `${missingPriceCount} ${this.transloco.translate(
              'newSummary.notifications.missingPriceMessage'
            )}`,
            type: 'warning',
            priority: 2,
            showViewButton: true,
            //!!! TODO: Localize View & Update All button text
            viewMenuItems: this.buildViewMenu(true), //!!! TODO: Need to pass existing view flag
            showUpdateAllButton: false,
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
            controlName: 'missingLaborNotification',
            heading: this.transloco.translate('newSummary.notifications.missingLaborHeading'),
            message: `${missingLaborCount} ${this.transloco.translate(
              'newSummary.notifications.missingLaborMessage'
            )}`,
            type: 'warning',
            priority: 2,
            showViewButton: true,
            //!!! TODO: Localize View & Update All button text
            viewMenuItems: this.buildViewMenu(false), //!!! TODO: Need to pass existing view flag
            showUpdateAllButton: false,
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

  //!!! TODO: Localize text
  private buildViewMenu(currentlyFiltering: boolean): NotificationViewMenuModel[] {
    const result: NotificationViewMenuModel[] = [];
    if (currentlyFiltering) {
      result.push({
        text: 'Show All Rows',
        iconPath: 'assets/images/show_all_rows-icon.svg',
      });
    } else {
      result.push({
        text: 'Show Only Rows With This Notification',
        iconPath: 'assets/images/highlight_row-icon.svg',
      });
    }
    return result;
  }
}
