import { Component, OnDestroy, OnInit } from '@angular/core';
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
  
  get notificationsHeading() {
    return this.transloco.translate('newSummary.notifications.notificationsHeading');
  }
  get pricingUpdateTitle() {
    return this.transloco.translate('newSummary.notifications.updatePricingTitle');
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

  onUpdateAll() {
    this.summaryFacade.applyEstimateLineItemsPricingUpdate();
  }
}
