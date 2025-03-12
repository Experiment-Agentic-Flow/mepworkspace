import { fakeAsync, TestBed } from '@angular/core/testing';
import { AlertsService } from './alerts.service';
import { StateService } from './state.service';
import { MockStateService } from '../../testing/mocks/mock-state.service';

import { AlertViewModel } from '../models/alert-view-model';
import { CreateAlertViewModel } from '../models/create-alert-view-model';
import { of } from 'rxjs';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ResponseModel } from '../models/responses/response-model';

describe('AlertsService', () => {
  @Injectable()
  class MockHttpClient {
    get() { }
    put() { }
    post() { }
    delete() {}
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
    const response = new ResponseModel<AlertViewModel[]>();
    response.data = [new AlertViewModel()];
    const getSpy = jest.spyOn(http, 'get').mockReturnValue(of(response));
    service.getAlerts();

    expect(getSpy).toHaveBeenCalled();
  }));

  it('should make the correct get call when createAlert is called', fakeAsync(() => {
    const req = new CreateAlertViewModel();
    const getSpy = jest.spyOn(http, 'post').mockReturnValue(of(req));
    service.createAlert(req);

    expect(getSpy).toHaveBeenCalled();
  }));

  it('should make the correct get call when editAlert is called', fakeAsync(() => {
    const req = new AlertViewModel();
    const getSpy = jest.spyOn(http, 'put').mockReturnValue(of(req));
    service.editAlert(req);

    expect(getSpy).toHaveBeenCalled();
  }));

  it('should make the correct delete call when delete alerts is called', fakeAsync(() => {
    const spy = jest.spyOn(http, 'delete');
    service.deleteAlert('');

    expect(spy).toHaveBeenCalled();
  }));
});
