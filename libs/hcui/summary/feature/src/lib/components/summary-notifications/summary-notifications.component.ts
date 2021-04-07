import { Component, OnDestroy } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { SummaryNotificationModel } from '../../models/summary-notification.model';
import { SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { NotificationService } from '../../services/notification.service';
import { FilteringService } from '../../services/filtering.service';

@Component({
  selector: 'mep-summary-notifications',
  templateUrl: './summary-notifications.component.html',
  styleUrls: ['./summary-notifications.component.scss'],
})
export class SummaryNotificationsComponent implements OnDestroy {
  isAlive = true;
  notifications$: Observable<SummaryNotificationModel[]>;
  isUpdateInProgress$: Observable<boolean>;

  showPricingUpdateViewMenu = false;
  showMissingPriceViewMenu = false;
  showMissingLaborViewMenu = false;

  arePricingUpdateItemsFiltered = false;
  areMissingPriceItemsFiltered = false;
  areMissingLaborItemsFiltered = false;

  pricingUpdateViewMenuItems = [];
  missingPriceViewMenuItems = [];
  missingLaborViewMenuItems = [];

  get viewButtonText() {
    return this.transloco.translate('newSummary.notifications.view');
  }

  constructor(
    private filteringService: FilteringService,
    private notificationService: NotificationService,
    private summaryFacade: SummaryFacade,
    private transloco: TranslocoService) {
    this.notifications$ = this.notificationService.notifications$;
    this.isUpdateInProgress$ = this.summaryFacade.isPriceUpdateForEstimateLineItemsInProgress$;

    summaryFacade.arePricingUpdateItemsFiltered$.pipe(takeWhile(() => this.isAlive))
      .subscribe(filtered => {
        this.arePricingUpdateItemsFiltered = filtered;
        this.buildPricingUpdateViewMenu(filtered);
      });

      summaryFacade.areMissingPriceItemsFiltered$.pipe(takeWhile(() => this.isAlive))
      .subscribe(filtered => {
        this.areMissingPriceItemsFiltered = filtered;
        this.buildMissingPriceViewMenu(filtered);
      });

      summaryFacade.areMissingLaborItemsFiltered$.pipe(takeWhile(() => this.isAlive))
      .subscribe(filtered => {
        this.areMissingLaborItemsFiltered = filtered;
        this.buildMissingLaborViewMenu(filtered);
      });
  }

  ngOnDestroy() {
    this.isAlive = false;
  }

  private buildPricingUpdateViewMenu(filtered: boolean) {
    if (filtered) {
      this.pricingUpdateViewMenuItems = [
        {
          text: this.transloco.translate('newSummary.notifications.showAllRows'),
          iconPath: 'assets/images/show_all_rows-icon.svg',
        }
      ];
    } else {
      this.pricingUpdateViewMenuItems = [
        {
          text: this.transloco.translate('newSummary.notifications.showOnlyRowsWithThisNotification'),
          iconPath: 'assets/images/highlight_row-icon.svg',
        }
      ];
    }
  }

  private buildMissingPriceViewMenu(filtered: boolean) {
    if (filtered) {
      this.missingPriceViewMenuItems = [
        {
          text: this.transloco.translate('newSummary.notifications.showAllRows'),
          iconPath: 'assets/images/show_all_rows-icon.svg',
        }
      ];
    } else {
      this.missingPriceViewMenuItems = [
        {
          text: this.transloco.translate('newSummary.notifications.showOnlyRowsWithThisNotification'),
          iconPath: 'assets/images/highlight_row-icon.svg',
        }
      ];
    }
  }

  private buildMissingLaborViewMenu(filtered: boolean) {
    if (filtered) {
      this.missingLaborViewMenuItems = [
        {
          text: this.transloco.translate('newSummary.notifications.showAllRows'),
          iconPath: 'assets/images/show_all_rows-icon.svg',
        }
      ];
    } else {
      this.missingLaborViewMenuItems = [
        {
          text: this.transloco.translate('newSummary.notifications.showOnlyRowsWithThisNotification'),
          iconPath: 'assets/images/highlight_row-icon.svg',
        }
      ];
    }
  }

  onContentReady(e) {
    const contentElement = e.component.content();
    contentElement.style.padding = '0';
    contentElement.style.margin = '-12px';
  }

  onPricingUpdateViewMenuItemClick(index: number) {
    this.showPricingUpdateViewMenu = false;
    this.summaryFacade.filterSummaryPricingUpdateItems(!this.arePricingUpdateItemsFiltered);
    //this.filteringService.applyPriceUpdateFilter(!this.arePricingUpdateItemsFiltered);
  }

  onMissingPriceViewMenuItemClick(index: number) {
    this.showMissingPriceViewMenu = false;
    this.summaryFacade.filterSummaryMissingPriceItems(!this.areMissingPriceItemsFiltered);
    //this.filteringService.applyMissingNetPriceFilter(!this.areMissingPriceItemsFiltered);
  }

  onMissingLaborViewMenuItemClick(index: number) {
    this.showMissingLaborViewMenu = false;
    this.summaryFacade.filterSummaryMissingLaborItems(!this.areMissingLaborItemsFiltered);
    //this.filteringService.applyMissingLaborFilter(!this.areMissingPriceItemsFiltered);
  }

  onUpdateAll() {
    this.summaryFacade.applyEstimateLineItemsPricingUpdate();
  }
}
