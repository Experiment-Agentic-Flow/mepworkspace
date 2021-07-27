/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { HttpClient, HttpHandler } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { DistributionContext } from '../models/distribution-context.model';
import { HttpMethod, HttpRequest } from '../models/http-request.model';
import { Ticket } from '../models/ticket.model';

import { HangersUiClientService } from './hangers-ui-client.service';
import { HttpService } from './http.service';
import { URLProvider } from './url.provider';

@Injectable()
class UrlProviderMock implements URLProvider {
  public getURL(): string {
    return 'url';
  }
}

describe('HangersUiClientService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [{ provide: URLProvider, useClass: UrlProviderMock }, HttpClient, HttpHandler]
    })
  );

  it('should be created', () => {
    const service: HangersUiClientService = TestBed.inject(HangersUiClientService);
    expect(service).toBeTruthy();
  });

  it('getDistributionStatus should send request', async () => {
    // Arrange
    const httpService = TestBed.inject(HttpService);
    const urlService = TestBed.inject(URLProvider);
    const clientService = TestBed.inject(HangersUiClientService);
    const sessionId = 'dummy-sessionId';

    const expectedRequest: HttpRequest = {
      httpMethod: HttpMethod.GET,
      path: 'url/sessions/' + sessionId + '/status',
      body: null
    };
    spyOn(httpService, 'executeRequest').and.returnValue(of('Dummy-Result'));
    spyOn(urlService, 'getURL').and.returnValue('url');

    // Act
    const resultTicket$ = clientService.getDistributionStatus(sessionId);

    // Assert
    resultTicket$.subscribe(result => {
      expect(result).toEqual('Dummy-Result');
    });
    expect(httpService.executeRequest).toHaveBeenCalledWith(expectedRequest);
  });

  it('startDistribution should send request', async () => {
    // Arrange
    const httpService = TestBed.inject(HttpService);
    const urlService = TestBed.inject(URLProvider);
    const clientService = TestBed.inject(HangersUiClientService);
    const sessionId = 'dummy-sessionId';
    const expectedTicket: Ticket = {
      id: '1',
      status: 'in progress',
      job: 'testJob',
      propertySet: null
    };
    const expectedCalculation: DistributionContext = { key: 'A', properties: new Map<string, any>() };
    const expectedRequest: HttpRequest = {
      httpMethod: HttpMethod.POST,
      path: 'url/sessions/' + sessionId + '/calculate',
      body: { key: 'A' }
    };
    spyOn(httpService, 'executeRequest').and.returnValue(of(expectedTicket));
    spyOn(urlService, 'getURL').and.returnValue('url');

    // Act
    const resultTicket$ = clientService.startDistribution(sessionId, expectedCalculation);

    // Assert
    resultTicket$.subscribe(resultTicket => {
      expect(resultTicket).toEqual(expectedTicket);
    });
    expect(httpService.executeRequest).toHaveBeenCalledWith(expectedRequest);
  });

  it('getTicketFromSession should send request', async () => {
    // Arrange
    const httpService = TestBed.inject(HttpService);
    const urlService = TestBed.inject(URLProvider);
    const clientService = TestBed.inject(HangersUiClientService);
    const sessionId = 'dummy-sessionId';
    const expectedTicket: Ticket = {
      id: '1',
      status: 'in progress',
      job: 'testJob',
      propertySet: null
    };
    const expectedRequest: HttpRequest = {
      httpMethod: HttpMethod.GET,
      path: 'url/ui/' + sessionId + '/ticket',
      body: null
    };
    spyOn(httpService, 'executeRequest').and.returnValue(of(expectedTicket));
    spyOn(urlService, 'getURL').and.returnValue('url');

    // Act
    const resultTicket$ = clientService.getTicketFromSession(
      sessionId,
    );

    // Assert
    resultTicket$.subscribe(resultTicket => {
      expect(resultTicket).toEqual(expectedTicket);
    });
    expect(httpService.executeRequest).toHaveBeenCalledWith(expectedRequest);
  });
});
