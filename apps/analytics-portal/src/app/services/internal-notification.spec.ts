import { fakeAsync, TestBed } from '@angular/core/testing';
import { AlertsService } from 'apps/analytics-portal/src/app/services/alerts.service';
import { InternalNotificationService } from 'apps/analytics-portal/src/app/services/internal-notification.service';
import { MockStateService } from 'apps/analytics-portal/src/testing/mocks/mock-state.service';

import { AlertViewModel } from 'apps/analytics-portal/src/app/models/alert-view-model';
import { CreateAlertViewModel } from '../models/create-alert-view-model';
import { of } from 'rxjs';
import { Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { ResponseModel } from '../models/responses/response-model';

describe('EmailService', () => {
  @Injectable()
  class MockHttpClient {
    get() { }
    put() { }
    post() { }
    delete() {}
  }

  let service: InternalNotificationService;
  let http: HttpClient;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: HttpClient, useClass: MockHttpClient }
      ]
    });
    service = TestBed.inject(InternalNotificationService);
    http = TestBed.inject(HttpClient);
  });


  it('should create', () => {
    expect(service).toBeTruthy();
  });

  it('should make send email notifications to marketing', fakeAsync(() => {
    const getSpy = spyOn(http, 'post');
    service.sendRequestPremium('PAGE');

    expect(getSpy).toHaveBeenCalled();
  }));
});
