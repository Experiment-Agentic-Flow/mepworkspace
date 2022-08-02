/*
* Copyright © 2021, Trimble Inc.
* All rights reserved.
*
* The entire contents of this file is protected by U.S. and
* International Copyright Laws. Unauthorized reproduction,
* reverse-engineering, and distribution of all or any portion of
* the code contained in this file is strictly prohibited and may
* result in severe civil and criminal penalties and will be
* prosecuted to the maximum extent possible under the law.
*
* CONFIDENTIALITY
*
* This source code and all resulting intermediate files, as well as the
* application design, are confidential and proprietary trade secrets of
* Trimble Inc.
*/

import { Component, ElementRef, HostBinding, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { LifeCycleService } from 'apps/analytics-portal/src/app/services/life-cycle.service';
import { Observable, Subscription } from 'rxjs';
import { NotificationViewModel } from '../models/notification-view-model';
import { StateService } from '../services/state.service';

@Component({
  selector: 'app-notifications-component',
  templateUrl: './notifications.component.html',
  styleUrls: ['./notifications.component.scss']
})

export class NotificationsComponent implements OnInit, OnDestroy {
  @ViewChild('iframe') iframe: ElementRef;
  @HostBinding('class') class = 'modus-content-rows';

  public items: Observable<NotificationViewModel[]> = null;
  public selectedItem: NotificationViewModel = null;
  public hasItems = false;
  public subscriptions: Subscription[] = [];

  constructor(private stateService: StateService, public lifeCycleService: LifeCycleService) { }

  public get showSelectedItem(): boolean {
    return this.selectedItem !== null;
  }

  ngOnInit(): void {
    this.items = this.stateService.notifications$;
    this.subscriptions.push(this.items.subscribe((array: NotificationViewModel[]) => {
      this.hasItems = array.length > 0;
    }));
  }

  ngOnDestroy(): void {
    this.lifeCycleService.unsubscribeSubscriptions(this.subscriptions);
  }

  public openNotification(notification: NotificationViewModel): void {
    this.selectedItem = notification;
    this.stateService.updateNotificationReadStatus(this.selectedItem.notificationLogId, this.selectedItem.userNotificationId);

    const doc = this.iframe.nativeElement.contentDocument;
    doc.open();
    doc.write(this.selectedItem.body);
    doc.close();

    this.iframe.nativeElement.height = (doc.body.scrollHeight * 1.1) + 'px';

    const links: Element[] = Array.from(doc.getElementsByTagName('a'));
    links.forEach((link: any) => {
      link.target = '_blank';
    });
  }

  public hideSelected(): void {
    this.selectedItem = null;
  }
}
