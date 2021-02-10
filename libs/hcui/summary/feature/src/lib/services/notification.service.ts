import { switchMap, count, distinct, mergeMap, map } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { of, combineLatest } from 'rxjs';
import { PricedItem, SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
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

  missingPriceNotification$ = this.summaryFacade.pricedItems$
    .pipe(
      switchMap(items => this.distinctCount(items.filter(item => !item.netPrice), this.uniqueItemSelector)),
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

  missingLaborNotification$ = this.summaryFacade.pricedItems$
    .pipe(
      switchMap(items => this.distinctCount(items.filter(item => !item.laborHours), this.uniqueItemSelector)),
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

  notifications$ = combineLatest([
    this.missingPriceNotification$,
    this.missingLaborNotification$,
    this.priceUpdateNotification$
  ]).pipe(
    map(([missingPrice, missingLabor, priceUpdate]) =>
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

  private distinctCount(items: PricedItem[], selector) {
    return of(items).pipe(
      mergeMap(filteredItems => filteredItems),
      distinct(selector),
      count()
    );
  }

  private uniqueItemSelector = item => item.fittingId + item.size;  
}