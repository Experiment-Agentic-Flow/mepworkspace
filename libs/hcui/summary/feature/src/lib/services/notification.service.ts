import { filter, map, withLatestFrom } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { combineLatest } from 'rxjs';
import { SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { StateService } from '../application-services/state.service';
import { TranslocoService } from '@ngneat/transloco';
import { SummaryNotificationModel } from '../models/summary-notification.model';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  priceUpdateNotification$ = combineLatest([
    this.stateService.isPriceUpdateAvailable$,
    this.stateService.isLuckinsPriceUpdateAvailable$
  ]).pipe(
    map(([isBDPriceUpdateAvailable, isLuckinsPriceUpdateAvailable]) => {
      if (isBDPriceUpdateAvailable || isLuckinsPriceUpdateAvailable) {
        return [
          {
            heading: this.transloco.translate('newSummary.notifications.pricingUpdateHeading'),
            message: this.transloco.translate('newSummary.notifications.pricingUpdateMessage'),
            type: 'info',
            priority: 1
          } as SummaryNotificationModel
        ];
      }
      return [];
    })
  );

  missingPriceNotification$ = this.summaryFacade.summaryNotifications$
    .pipe(
      map(notification => notification.missingNetPriceCount),
      map(missingPriceCount => {
        return missingPriceCount
          ? [
            {
              heading: this.transloco.translate('newSummary.notifications.missingPriceHeading'),
              message: `${missingPriceCount} ${this.transloco.translate('newSummary.notifications.missingPriceMessage')}`,
              type: 'warning',
              priority: 2
            } as SummaryNotificationModel
          ]
          : [];
      })
    );

  missingLaborNotification$ = this.summaryFacade.summaryNotifications$
    .pipe(
      map(notification => notification.missingLaborCount),
      map(missingLaborCount => {
        return missingLaborCount
          ? [
            {
              heading: this.transloco.translate('newSummary.notifications.missingLaborHeading'),
              message: `${missingLaborCount} ${this.transloco.translate('newSummary.notifications.missingLaborMessage')}`,
              type: 'warning',
              priority: 2
            } as SummaryNotificationModel
          ]
          : [];
      })
    );

  notifications$ = this.summaryFacade.summaryNotificationLoaded$.pipe(
    filter(loaded => !!loaded),
    withLatestFrom(
    this.missingPriceNotification$,
    this.missingLaborNotification$,
    this.priceUpdateNotification$
    ),
    map(([_, missingPrice, missingLabor, priceUpdate]) =>
      missingPrice
        .concat(missingLabor)
        .concat(priceUpdate)
        .sort((a, b) => a.priority - b.priority)
    )
  );

  constructor(
    private summaryFacade: SummaryFacade,
    private stateService: StateService,
    private transloco: TranslocoService
  ) { }
}