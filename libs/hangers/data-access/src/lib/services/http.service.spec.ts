/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { HttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { HttpMethod, HttpRequest } from '../models/http-request.model';
import { Element } from '../models/element.model'

import { HttpService } from './http.service';

describe('HttpService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('execute get Request should call httpService', async () => {
    // Arrange
    const httpClient = new HttpClient(null);
    const element: Element = {id: 1, propertySet: null, connectors: null};
    spyOn(httpClient, 'get').and.returnValue(of(element));
    const service = new HttpService(httpClient);
    const getRequest: HttpRequest = {httpMethod: HttpMethod.GET, path: 'api', body: null};

    // Act
    const result$ = service.executeRequest<Element>(getRequest);

    // Assert
    result$.subscribe(result => {
      expect(result.id).toEqual(element.id);
    });
    expect(httpClient.get).toHaveBeenCalled();
  });

  it('execute post Request should call httpservice with body', async () => {
      // Arrange
      const httpClient = new HttpClient(null);
      const element: Element = {id: 1, propertySet: null, connectors: null};
      spyOn(httpClient, 'post').and.returnValue(of(element));
      const service = new HttpService(httpClient);
      const expectedBody = { test: 'test' };
      const postRequest: HttpRequest = {httpMethod: HttpMethod.POST, path: 'api', body: expectedBody};

      // Act
      const result$ = service.executeRequest<Element>(postRequest);

      // Assert
      result$.subscribe(result => {
        expect(result.id).toEqual(element.id);
      });
      expect(httpClient.post).toHaveBeenCalledWith('api', expectedBody);
  });

  it('execute put request should call httpservice with body', async () => {
    // Arrange
    const httpClient = new HttpClient(null);
    const element: Element = {id: 1, propertySet: null, connectors: null};
    spyOn(httpClient, 'put').and.returnValue(of(element));
    const service = new HttpService(httpClient);
    const expectedBody = { test: 'test' };
    const postRequest: HttpRequest = {httpMethod: HttpMethod.PUT, path: 'api', body: expectedBody};

    // Act
    const result$ = service.executeRequest<Element>(postRequest);

    // Assert
    result$.subscribe(result => {
      expect(result.id).toEqual(element.id);
    });
    expect(httpClient.put).toHaveBeenCalledWith('api', expectedBody);
  });

  it('execute delete request should call httpservice with body', async () => {
      // Arrange
      const httpClient = new HttpClient(null);
      const element: Element = {id: 1, propertySet: null, connectors: null};
      spyOn(httpClient, 'delete').and.returnValue(of(element));
      const service = new HttpService(httpClient);
      const getRequest: HttpRequest = {httpMethod: HttpMethod.DELETE, path: 'api', body: null};

      // Act
      const result$ = service.executeRequest<Element>(getRequest);

      // Assert
      result$.subscribe(result => {
        expect(result.id).toEqual(element.id);
      });
      expect(httpClient.delete).toHaveBeenCalled();
  });
});
