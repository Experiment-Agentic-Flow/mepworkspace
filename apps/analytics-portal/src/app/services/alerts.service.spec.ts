import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { AlertsService } from 'apps/analytics-portal/src/app/services/alerts.service';
import { StateService } from 'apps/analytics-portal/src/app/services/state.service';
import { MockStateService } from 'apps/analytics-portal/src/testing/mocks/mock-state.service';
import { MockAlertsService } from 'apps/analytics-portal/src/testing/mocks/mock-alerts.service';

import { AlertViewModel } from 'apps/analytics-portal/src/app/models/alert-view-model';
import { BehaviorSubject, of, Subscription } from 'rxjs';
import { AlertsComponent } from 'apps/analytics-portal/src/app/alerts/alerts.component';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AlertWrapperModel } from 'apps/analytics-portal/src/app/models/alert-wrapper-model';

describe('AlertsService', () => {
  @Injectable()
  class MockHttpClient {
    get() { }
    put() { }
    post() { }
  }

  let service: AlertsService;
  let http: HttpClient;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: HttpClient, useClass: MockHttpClient },
        { provide: StateService, useClass: MockStateService}
      ]
    });
    service = TestBed.inject(AlertsService);
    http = TestBed.inject(HttpClient);

    service = TestBed.inject(AlertsService);
    http = TestBed.inject(HttpClient);
  });


  it('should create', () => {
    expect(service).toBeTruthy();
  });

  it('should make the correct get call when get alerts is called', fakeAsync(() => {
    const response = new AlertWrapperModel();
    response.data = [new AlertViewModel()];
    const getSpy = spyOn(http, 'get').and.returnValue(of(response));
    service.getAlerts();

    expect(getSpy).toHaveBeenCalled();
  }));
});
