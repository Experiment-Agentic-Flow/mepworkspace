import { Component, OnInit } from '@angular/core';
import { SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { SummaryNotificationModel } from '../../models/summary-notification.model';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'mep-summary-notifications',
  templateUrl: './summary-notifications.component.html',
  styleUrls: ['./summary-notifications.component.scss'],
})
export class SummaryNotificationsComponent implements OnInit {
  isAlive = true;
  notifications$: Observable<SummaryNotificationModel[]>;
  isUpdateInProgress$: Observable<boolean>;

  showPricingUpdateViewMenu = false;
  showMissingPriceViewMenu = false;
  showMissingViewMenu = false;

  //!!! TODO: Need to base on state, and localize...
  pricingUpdateViewMenuItems = [
      { text: 'Show Only Rows With This Notification', iconPath: 'assets/images/highlight_row-icon.svg' },
  ]
  missingPriceViewMenuItems = [
    { text: 'Show All Rows', iconPath: 'assets/images/show_all_rows-icon.svg' },
  ]
  missingLaborViewMenuItems = [
    { text: 'Show Only Rows With This Notification', iconPath: 'assets/images/highlight_row-icon.svg' },
  ]

  get viewButtonText() {
    return this.transloco.translate('newSummary.notifications.view');
  }

  constructor(
    private notificationService: NotificationService,
    private summaryFacade: SummaryFacade,
    private transloco: TranslocoService) {
    this.notifications$ = this.notificationService.notifications$;
    this.isUpdateInProgress$ = this.summaryFacade.isPriceUpdateForEstimateLineItemsInProgress$;
  }

  ngOnInit(): void {}

  onContentReady(e) {
    const contentElement = e.component.content();
    contentElement.style.padding = '0';
    contentElement.style.margin = '-12px';
  }

  onPricingUpdateViewMenuItemClick() {
    this.showPricingUpdateViewMenu = false;
    //!!! TODO: Take relevant action
  }

  onMissingPriceViewMenuItemClick() {
    this.showMissingPriceViewMenu = false;
    //!!! TODO: Take relevant action
  }

  onMissingLaborViewMenuItemClick() {
    this.showMissingViewMenu = false;
    //!!! TODO: Take relevant action
  }

  onUpdateAll() {
    this.summaryFacade.applyEstimateLineItemsPricingUpdate();
  }
}
