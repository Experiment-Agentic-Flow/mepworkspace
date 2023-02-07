import { HttpClient } from '@angular/common/http';
import { FiltersService } from 'apps/analytics-portal/src/app/services/filters.service';

import { fakeAsync, TestBed } from '@angular/core/testing';
import { StateService } from 'apps/analytics-portal/src/app/services/state.service';
import { MockStateService } from 'apps/analytics-portal/src/testing/mocks/mock-state.service';
import { AdViewModel } from 'apps/analytics-portal/src/app/models/ad-view-model';
import { of } from 'rxjs';
import { Injectable } from '@angular/core';
import { ResponseModel } from '../models/responses/response-model';
import { SearchFiltersViewModel } from '../models/search-filters-view-model';
import { RegionalFiltersViewModel } from '../models/regional-filters-view-model';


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

  it('should make the correct get call when get search is called', fakeAsync(() => {
    const response = new ResponseModel<SearchFiltersViewModel[]>();
    response.data = [new SearchFiltersViewModel()];
    const getSpy = spyOn(http, 'get').and.returnValue(of(response));
    service.getSearch();

    expect(getSpy).toHaveBeenCalled();
  }));

  it('should make the correct get call when get regions is called', fakeAsync(() => {
    const response = new ResponseModel<RegionalFiltersViewModel[]>();
    response.data = [new RegionalFiltersViewModel()];
    const getSpy = spyOn(http, 'get').and.returnValue(of(response));
    service.getRegions();

    expect(getSpy).toHaveBeenCalled();
  }));
});
