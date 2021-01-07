import { Component, OnInit } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { PricedItem, SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { StateService } from '../../application-services/state.service';
import { BehaviorSubject, combineLatest, EMPTY, merge, Observable, of } from 'rxjs';
import {
  mergeMap,
  filter,
  distinct,
  count,
  map,
  withLatestFrom,
  flatMap,
  tap,
  take,
  switchMap,
  mapTo
} from 'rxjs/operators';
import { SummaryNotificationModel } from './summary-notification.model';

@Component({
  selector: 'mep-summary-notifications',
  templateUrl: './summary-notifications.component.html',
  styleUrls: ['./summary-notifications.component.scss']
})
export class SummaryNotificationsComponent implements OnInit {
  notifications$: Observable<SummaryNotificationModel[]>;
  get notificationsHeading() {
    return this.transloco.translate('newSummary.notifications.notificationsHeading');
  }
  constructor(
    summaryFacade: SummaryFacade,
    applicationStateService: StateService,
    private transloco: TranslocoService
  ) {
    const priceUpdateNotification$ = combineLatest([
      applicationStateService.isPriceUpdateAvailable$,
      applicationStateService.isLuckinsPriceUpdateAvailable$
    ]).pipe(
      map(([isBDPriceUpdateAvailable, isLuckinsPriceUpdateAvailable]) => {
        if (isBDPriceUpdateAvailable || isLuckinsPriceUpdateAvailable) {
          return [
            {
              heading: transloco.translate('newSummary.notifications.pricingUpdateHeading'),
              message: transloco.translate('newSummary.notifications.pricingUpdateMessage'),
              type: 'info',
              priority: 1
            } as SummaryNotificationModel
          ];
        }
        return [];
      })
    );

    const uniqueItemSelector = item => item.fittingId + item.size;
    const missingPriceNotification$ = summaryFacade.pricedItems$.pipe(
      switchMap(items => this.distinctCount(items.filter(item => !item.netPrice), uniqueItemSelector)),
      map(missingPriceCount => {
        return missingPriceCount
          ? [
              {
                heading: transloco.translate('newSummary.notifications.missingPriceHeading'),
                message: `${missingPriceCount} ${transloco.translate('newSummary.notifications.missingPriceMessage')}`,
                type: 'warning',
                priority: 2
              } as SummaryNotificationModel
            ]
          : [];
      })
    );

    const missingLaborNotification$ = summaryFacade.pricedItems$.pipe(
      switchMap(items => this.distinctCount(items.filter(item => !item.laborHours), uniqueItemSelector)),
      map(missingLaborCount => {
        return missingLaborCount
          ? [
              {
                heading: transloco.translate('newSummary.notifications.missingLaborHeading'),
                message: `${missingLaborCount} ${transloco.translate('newSummary.notifications.missingLaborMessage')}`,
                type: 'warning',
                priority: 2
              } as SummaryNotificationModel
            ]
          : [];
      })
    );

    this.notifications$ = combineLatest([
      missingPriceNotification$,
      missingLaborNotification$,
      priceUpdateNotification$
    ]).pipe(
      map(([missingPrice, missingLabor, priceUpdate]) =>
        missingPrice
          .concat(missingLabor)
          .concat(priceUpdate)
          .sort((a, b) => a.priority - b.priority)
      )
    );
  }

  private distinctCount(items: PricedItem[], selector) {
    return of(items).pipe(
      mergeMap(filteredItems => filteredItems),
      distinct(selector),
      count()
    );
  }

  ngOnInit(): void {}
}
