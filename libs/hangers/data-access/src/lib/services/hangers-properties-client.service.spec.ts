/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { HttpClient, HttpHandler } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';

import { HangersPropertiesClientService } from './hangers-properties-client.service';
import { HttpService } from './http.service';
import { URLProvider } from './url.provider';

class UrlProviderMock implements URLProvider {
  public getURL(): string {
    throw new Error('Method not implemented.');
  }
}

describe('HangersPropertiesService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [{ provide: URLProvider, useClass: UrlProviderMock }, HttpHandler, HttpClient, HttpService]
    })
  );

  it('should be created', () => {
    const service: HangersPropertiesClientService = TestBed.inject(HangersPropertiesClientService);
    expect(service).toBeTruthy();
  });
});
