import { HttpClient } from '@angular/common/http';
import { FiltersService } from 'apps/analytics-portal/src/app/services/filters.service';

import { fakeAsync, TestBed } from '@angular/core/testing';
import { StateService } from 'apps/analytics-portal/src/app/services/state.service';
import { MockStateService } from 'apps/analytics-portal/src/testing/mocks/mock-state.service';
import { ResponseModel } from 'apps/analytics-portal/src/app/models/response-model';
import { AdViewModel } from 'apps/analytics-portal/src/app/models/ad-view-model';
import { of } from 'rxjs';
import { Injectable } from '@angular/core';


describe('AlertsService', () => {
  @Injectable()
  class MockHttpClient {
    get() { }
    put() { }
    post() { }
  }

  let service: FiltersService;
  let http: HttpClient;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: HttpClient, useClass: MockHttpClient },
        { provide: StateService, useClass: MockStateService}
      ]
    });
    service = TestBed.inject(FiltersService);
    http = TestBed.inject(HttpClient);

    service = TestBed.inject(FiltersService);
    http = TestBed.inject(HttpClient);
  });


  it('should create', () => {
    expect(service).toBeTruthy();
  });

  it('should make the correct get call when get alerts is called', fakeAsync(() => {
    const response = new ResponseModel<AdViewModel[]>();
    response.data = [new AdViewModel()];
    const getSpy = spyOn(http, 'get').and.returnValue(of(response));
    service.getAds();

    expect(getSpy).toHaveBeenCalled();
  }));
});
