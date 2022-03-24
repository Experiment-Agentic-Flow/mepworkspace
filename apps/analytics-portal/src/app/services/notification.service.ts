/* eslint-disable max-len */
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

import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import * as moment from 'moment';
import { NotificationViewModel } from '../models/notification-view-model';
import { StringService } from './string.service';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { NotificationDisplayStatus } from '../models/notification-display-status';
import { ErrorService } from './error.service';

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  constructor(private stringService: StringService, private http: HttpClient) {}

  public getNotifications(): Observable<NotificationViewModel[]> {
    const sixWeeksAgo: moment.Moment = moment().subtract(42, 'days');
    const startDate = sixWeeksAgo.toISOString();
    const url = environment.notificationServiceUrl + 'Notification/UserNotifications?startDate=' + startDate;
    return this.http.get<NotificationViewModel[]>(url).pipe(catchError(ErrorService.handleHttpErrorResponse));
  }

  public getDisplayNotifications(rawNotifications: NotificationViewModel[]): NotificationViewModel[] {
    const result: NotificationViewModel[] = [];
    let viewModel: NotificationViewModel;

    rawNotifications.forEach((n) => {
      viewModel = { ...n };
      viewModel.displaySentDate = moment.utc(n.sentDate).calendar();
      viewModel.isRead = n.displayStatus === NotificationDisplayStatus.read;
      viewModel.shortSubject = this.stringService.clampStringToLength(n.subject, 80);
      result.push(viewModel);
    });

    return result;
  }

  public setNotificationReadStatus(notificationLogId: string, userNotificationId: number): Observable<any> {
    const url = `${environment.notificationServiceUrl}Notification/ReadStatus?notificationLogId=${notificationLogId}&userNotificationId=${userNotificationId}`;
    return this.http.post(url, null).pipe(catchError(ErrorService.handleHttpErrorResponse));
  }
}
