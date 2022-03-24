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

import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { NotificationViewModel } from '../models/notification-view-model';
import { NotificationService } from './notification.service';
import * as moment from 'moment';
import { NotificationDisplayStatus } from '../models/notification-display-status';
import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { of } from 'rxjs';

@Injectable()
class MockHttpClient {
  post() {}
  get() {}
  put() {}
}

const getMockNotificationViewModel = (): NotificationViewModel => {
  const viewModel = new NotificationViewModel();
  viewModel.sentDate = moment.utc(new Date()).format();
  viewModel.displayStatus = NotificationDisplayStatus.read;
  viewModel.subject =
    'This is a sample subject This is a sample subject This is a sample subject This is a sample subject';
  viewModel.notificationLogId = '123456789';
  viewModel.userNotificationId = 123456789;

  return viewModel;
};

const getMockHttpErrorResponse = (statusCode: number): HttpErrorResponse =>
  new HttpErrorResponse({
    status: statusCode,
    statusText: 'This is a sample error message',
  });

describe('NotificationService', () => {
  let service: NotificationService;
  let http: HttpClient;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [NotificationService, { provide: HttpClient, useClass: MockHttpClient }],
    });
    service = TestBed.inject(NotificationService);
    http = TestBed.inject(HttpClient);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should be set displaySentDate when calling getDisplayNotifications', () => {
    const viewModel = getMockNotificationViewModel();
    const result = service.getDisplayNotifications([viewModel]);
    expect(result[0]).toBeTruthy();
    expect(result[0].displaySentDate).toBeTruthy();
  });

  it('should be set shortSubject when calling getDisplayNotifications', () => {
    const viewModel = getMockNotificationViewModel();
    const result = service.getDisplayNotifications([viewModel]);
    expect(result[0]).toBeTruthy();
    expect(result[0].shortSubject).toBeTruthy();
  });

  it('should be set isRead to true when calling getDisplayNotifications', () => {
    const viewModel = getMockNotificationViewModel();
    viewModel.displayStatus = NotificationDisplayStatus.read;
    const result = service.getDisplayNotifications([viewModel]);
    expect(result[0]).toBeTruthy();
    expect(result[0].isRead).toEqual(true);
  });

  it('should be set isRead to false when calling getDisplayNotifications', () => {
    const viewModel = getMockNotificationViewModel();
    viewModel.displayStatus = NotificationDisplayStatus.unread;
    const result = service.getDisplayNotifications([viewModel]);
    expect(result[0]).toBeTruthy();
    expect(result[0].isRead).toEqual(false);
  });

  it('should call an http get when calling getNotifications', () => {
    const viewModel = getMockNotificationViewModel();
    const spy = spyOn(service['http'], 'get').and.returnValue(of([viewModel]));
    service.getNotifications().subscribe((response: NotificationViewModel[]) => {
      expect(spy).toHaveBeenCalled();
      expect(response).toBeTruthy();
      expect(response[0]).toBeTruthy();
      expect(response[0].sentDate).toEqual(viewModel.sentDate);
      expect(response[0].subject).toEqual(viewModel.subject);
      expect(response[0].displayStatus).toEqual(viewModel.displayStatus);
      expect(response[0].notificationLogId).toEqual(viewModel.notificationLogId);
      expect(response[0].userNotificationId).toEqual(viewModel.userNotificationId);
    });
  });

  it('should call an http post when calling setNotificationReadStatus', () => {
    const viewModel = getMockNotificationViewModel();
    const spy = spyOn(service['http'], 'post').and.returnValue(of('done'));
    service
      .setNotificationReadStatus(viewModel.notificationLogId, viewModel.userNotificationId)
      .subscribe((response: NotificationViewModel[]) => {
        expect(spy).toHaveBeenCalled();
        expect(response).toBeTruthy();
      });
  });

  // Calling the error handler in a unit test will fail the build on the build server :(
  // it('should throw an error when calling handleError', () => {
  //   let mock = getMockHttpErrorResponse(0);
  //   service.handleError(mock).subscribe((result) => {
  //     expect(result).toBeTruthy();
  //   });

  //   mock = getMockHttpErrorResponse(503);
  //   service.handleError(mock).subscribe((result) => {
  //     expect(result).toBeTruthy();
  //   });
  // });
});
