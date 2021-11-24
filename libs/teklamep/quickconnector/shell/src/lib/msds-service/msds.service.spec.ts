/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { DataProviderMock } from '../mocks/data.provider.mock';
import { MsdsService } from './msds.service';
import { HttpClient } from '@angular/common/http';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { cold, hot } from 'jasmine-marbles';

describe('MsdsService', () => {
  let service: MsdsService;
  let errorHandlerService: ErrorHandlerService;
  let client: HttpClient;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ErrorHandlerService,
        {
          provide: 'msdsApiUrl',
          useValue: 'apiUrl'
        }
      ]
    });
    service = TestBed.inject(MsdsService);
    errorHandlerService = TestBed.inject(ErrorHandlerService);
    client = TestBed.inject(HttpClient);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getComponents with no ids', () => {
    const result = service.getComponents([]);

    expect(result).toEqual(null);
  });

  it('getComponents', () => {
    spyOn(service as any, 'getComponents').and.returnValue(
      cold('a', { a: DataProviderMock.entities })
    );

    expect(service.getComponents(['id'])).toBeObservable(
      hot('a', { a: DataProviderMock.entities })
    );
  });

  it('getComponents returns no values', () => {
    spyOn(client as any, 'get').and.returnValue(of(null));

    service.getComponents(['id']).subscribe(result => expect(result).toEqual(null));
  });

  it('mapMsdsEntities', () => {
    const result = service.mapEntities(DataProviderMock.msdsEntities);

    expect(result).not.toBe(null);
    expect(result.length).toEqual(1);
    expect(result[0].catalogArticleProperties['diameter1Description']).toEqual(DataProviderMock.entities[0].catalogArticleProperties['diameter1Description']);
    expect(result[0].catalogArticleProperties['diameter2Description']).toEqual(DataProviderMock.entities[0].catalogArticleProperties['diameter2Description']);
    expect(result[0].catalogArticleProperties['connectionType1']).toEqual(DataProviderMock.entities[0].catalogArticleProperties['connectionType1']);
    expect(result[0].catalogArticleProperties['connectionType2']).toEqual(DataProviderMock.entities[0].catalogArticleProperties['connectionType2']);
  });
});
