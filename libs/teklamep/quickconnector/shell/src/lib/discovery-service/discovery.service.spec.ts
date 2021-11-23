/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { HttpClient } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { DataProviderMock } from '../mocks/data.provider.mock';
import { DiscoveryService } from './discovery.service';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';
import { of } from 'rxjs';

describe('DiscoveryService', () => {
  let service: DiscoveryService;
  let errorHandlerService: ErrorHandlerService;
  let client: HttpClient;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ErrorHandlerService,
        {
          provide: 'discoveryApiUrl',
          useValue: 'apiUrl'
        }
      ]
    });
    service = TestBed.inject(DiscoveryService);
    errorHandlerService = TestBed.inject(ErrorHandlerService);
    client = TestBed.inject(HttpClient);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getComponents', () => {
    spyOn(client as any, 'get').and.returnValue(of(DataProviderMock.entities));

    service.getComponents(['id']).subscribe(result => expect(result.length).toEqual(1));
  });

  it('getComponents returns no values', () => {
    spyOn(client as any, 'get').and.returnValue(of(null));

    service.getComponents(['id']).subscribe(result => expect(result[0]).toEqual(null));
  });

  it('mapTopazEntities', () => {
    let result = service.mapEntity(DataProviderMock.topazEntitiesMock[0]);

    expect(result).not.toBe(null);
    expect(result.id).toEqual(DataProviderMock.topazMappedEntity.id);
    expect(result.catalogArticleProperties['diameter1Description']).toEqual(DataProviderMock.topazMappedEntity.catalogArticleProperties['diameter1Description']);
    expect(result.catalogArticleProperties['diameter2Description']).toEqual(DataProviderMock.topazMappedEntity.catalogArticleProperties['diameter2Description']);
    expect(result.catalogArticleProperties['connectionType1']).toEqual(DataProviderMock.topazMappedEntity.catalogArticleProperties['connectionType1']);
    expect(result.catalogArticleProperties['connectionType2']).toEqual(DataProviderMock.topazMappedEntity.catalogArticleProperties['connectionType2']);
  });
});
