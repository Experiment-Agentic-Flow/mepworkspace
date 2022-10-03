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

import { AlertMonitor } from 'apps/analytics-portal/src/app/models/alert-monitor';
import { AlertSearchFiltersViewModel } from 'apps/analytics-portal/src/app/models/alert-search-filters-view-model';
import { AlertTrigger } from 'apps/analytics-portal/src/app/models/alert-trigger';

export class GetAlertViewModel {
  public alertDefinitionId: string;
  public trigger: AlertTrigger;
  public count: number;
  public monitor: AlertMonitor;
  public ads: string[];
  public searchFilters: AlertSearchFiltersViewModel;
  public name: string;
  public dataStartDate: string;
  public dataEndDate: string;
  public notificationEndDate: string;
  public isNotifiedByEmail: boolean;
  public emailSharing: EmailSharing[];
}

export class EmailSharing {
  public email: string;
  public sendWelcomeNotifcation: boolean;
  public alertSharingGuid: string;
}
