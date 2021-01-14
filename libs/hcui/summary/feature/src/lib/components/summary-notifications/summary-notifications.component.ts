import { Component, OnInit } from '@angular/core';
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
  notifications$: Observable<SummaryNotificationModel[]>;
  get notificationsHeading() {
    return this.transloco.translate('newSummary.notifications.notificationsHeading');
  }
  constructor(
    notificationService: NotificationService,
    private transloco: TranslocoService
  ) {
    this.notifications$ = notificationService.notifications$;
  }

  ngOnInit(): void { }
}
