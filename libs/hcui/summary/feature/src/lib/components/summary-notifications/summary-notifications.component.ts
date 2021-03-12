import { Component, OnInit } from '@angular/core';
import { SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { SummaryNotificationModel } from '../../models/summary-notification.model';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'mep-summary-notifications',
  templateUrl: './summary-notifications.component.html',
  styleUrls: ['./summary-notifications.component.scss']
})
export class SummaryNotificationsComponent implements OnInit {
  isAlive = true;
  notifications$: Observable<SummaryNotificationModel[]>;
  isUpdateInProgress$: Observable<boolean>;
  showPricingUpdateViewBtn = false;
  showMissingPriceViewBtn = false;
  showMissingViewBtn = false;
  priceUpdateViewMenuItems = [ //!!! TODO: Need to base on state, and localize...
    { text: 'Show Only Rows With This Notification', iconPath: 'assets/images/highlight_row-icon.svg' },
  ]

  get notificationsHeading() {
    return this.transloco.translate('newSummary.notifications.notificationsHeading');
  }
  get pricingUpdateTitle() {
    return this.transloco.translate('newSummary.notifications.updatePricingTitle');
  }
  get viewButtonText() {
    return this.transloco.translate('newSummary.notifications.view');
  }

  constructor(
    notificationService: NotificationService,
    private transloco: TranslocoService,
    private summaryFacade: SummaryFacade
  ) {
    this.notifications$ = notificationService.notifications$;
    this.isUpdateInProgress$ = summaryFacade.isPriceUpdateForEstimateLineItemsInProgress$;
  }

  ngOnInit(): void { }

  onContentReady(e) {
    const contentElement = e.component.content();
    contentElement.style.padding = '0';
    contentElement.style.margin = '-12px';
  }

  onDialogHidden(e) {
    this.showPricingUpdateViewBtn = false;
    this.showMissingPriceViewBtn = false;
    this.showMissingViewBtn = false;
  }

  onPricingUpdateViewMenuItemClick() {
    this.showPricingUpdateViewBtn = false;
    //!!! TODO: Take relevant action
  }

  onUpdateAll() {
    this.summaryFacade.applyEstimateLineItemsPricingUpdate();
  }
}
