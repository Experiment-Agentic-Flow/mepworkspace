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

import { AfterViewInit, Component, EventEmitter, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { Subscription } from 'rxjs';
import { SubscriptionModel } from '../../../../../src/app/models/subscription-model';
import { StateService } from '../../../../../src/app/services/state.service';
import { SubscriptionsService } from '../../../../../src/app/services/subscriptions.service';

@Component({
  selector: 'app-subscriptions',
  templateUrl: './subscriptions.component.html',
  styleUrls: ['./subscriptions.component.scss'],
})
export class SubscriptionsComponent implements OnInit, OnDestroy {
  @Output() closeEvent: EventEmitter<any> = new EventEmitter<any>();

  public subscriptions: SubscriptionModel[] = [];
  public subscriptionList: Subscription[] = [];
  public busyMessage = 'Getting Subscriptions';
  public showCloseIcons: boolean;

  constructor(public subscriptionsService: SubscriptionsService, public stateService: StateService) {}

  async ngOnInit() {
    this.showCloseIcons = this.subscriptionsService.showCloseIcons;
    try {
      this.subscriptions = await this.subscriptionsService.getSubscriptions(this.stateService.currentUser.userId);
      this.busyMessage = null;
    } catch {
      this.busyMessage = null;
    }
    return Promise.resolve();
  }

  public close(): void {
    this.closeEvent.emit();
  }

  public save(): void {
    this.busyMessage = 'Updating Subscriptions';
    this.subscriptionList.push(
      this.subscriptionsService
        .setSubscriptions(this.subscriptions, this.stateService.currentUser.customerRole)
        .subscribe((res) => {
          this.closeEvent.emit();
          this.busyMessage = null;
        })
    );
  }

  ngOnDestroy() {
    this.subscriptionsService.showCloseIcons = true;
    this.subscriptionList.forEach((s) => s.unsubscribe());
  }
}
