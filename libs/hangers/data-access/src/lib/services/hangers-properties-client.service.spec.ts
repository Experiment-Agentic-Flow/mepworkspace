/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';

import { HangersPropertiesClientService } from './hangers-properties-client.service';
import { HttpHandler, HttpClient,  } from '@angular/common/http';
import { HttpService } from './http.service';
import { HttpMethod, HttpRequest } from '../models/http-request.model';
import { URLProvider } from './url.provider';
import { of } from 'rxjs';

describe('HangersPropertiesClientService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        {provide: URLProvider, useClass: UrlProviderMock},
        HttpHandler,
        HttpClient,
        HttpService,
      ]
    });
  });

  it('should be created', () => {
    const service: HangersPropertiesClientService = TestBed.inject(HangersPropertiesClientService);
    expect(service).toBeTruthy();
  });


  it('startReportCreation should send request', async () => {
   // Arrange
    const httpService = TestBed.inject(HttpService);
    const urlService = TestBed.inject(URLProvider);
    const sessionId = '1234-1234-1234-1234';
    const expectedProperties = {
      key1: 4711,
      key2: 'value',
      key3: []
    };
    const expectedRequest: HttpRequest = {
      httpMethod: HttpMethod.GET,
      path: 'base/sessions/' + sessionId + '/properties/model',
      body: null
    };
    spyOn(httpService, 'executeRequest').and.returnValue(of(expectedProperties));
    spyOn(urlService, 'getURL').and.returnValue('base');
    const clientService = new HangersPropertiesClientService(httpService, urlService);

    // Act
    const resultProperties$ = clientService.getProperties(
      sessionId
    );

    // Assert
    resultProperties$.subscribe(resultProps => {
      expect(resultProps).toEqual(expectedProperties);
    });
    expect(httpService.executeRequest).toHaveBeenCalledWith(expectedRequest);
  });
});

class UrlProviderMock implements URLProvider {
  public getURL(): string {
    throw new Error('Method not implemented.');
  }
}