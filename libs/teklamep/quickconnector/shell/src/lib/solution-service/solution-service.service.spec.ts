/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { HttpClient } from '@angular/common/http';
import { HttpTestingController } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { Store } from '@ngrx/store';

import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';
import * as errorUtil from '@hcworkspace/teklamep/shared/utils/error-config';
import { SolutionServiceMocks } from './solution-service.service.mocks';
import { SolutionService } from './solution-service.service';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { UserConfig } from '../user-config/user-config';

const storeMock = {
  pipe() {
    return of({
      solutions: [],
      selectedSolution: null,
      error: null
    });
  },
  dispatch() {}
};

describe('SolutionService', () => {
  let service: SolutionService;
  let errorHandlerService: ErrorHandlerService;
  let httpClient: HttpClient;
  let httpClientMock: HttpTestingController;
  let translocoService: TranslocoService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, TranslocoTestingModule],
      providers: [
        SolutionService,
        ErrorHandlerService,
        UserConfig,
        {
          provide: 'nsApiUrl',
          useValue:
            'https://dev-nodesolverws.mepdevelopment.com/api/v1/nodesolver/nodes'
        },
        {
          provide: Store,
          useValue: storeMock
        }
      ]
    });
    service = TestBed.inject(SolutionService);
    errorHandlerService = TestBed.inject(ErrorHandlerService);
    httpClient = TestBed.inject(HttpClient);
    httpClientMock = TestBed.inject(HttpTestingController);
    translocoService = TestBed.inject(TranslocoService);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getSolutions', () => {
    spyOn(httpClient, 'post').and.returnValue(
      of(SolutionServiceMocks.solutionsResult)
    );
    service.getSolutions().subscribe(solutions => {
      expect(solutions.length).toBe(4);
    });
  });

  it('getSolutions - no result', () => {
    spyOn(httpClient, 'post').and.returnValue(
      of(SolutionServiceMocks.noSolutionsResult)
    );
    service.getSolutions().subscribe(solutions => {
      expect(solutions.length).toBe(0);
    });
    expect(errorHandlerService.keyError.value).toEqual({
      name: 'noData',
      type: 'error'
    });
  });

  it('mapSolutions', () => {
    expect(
      service.mapSolutions(SolutionServiceMocks.solutionsResult).length
    ).toEqual(4);
  });

  it('mapSolutions - show error', () => {
    spyOn((service as any).handlerService, 'showError');

    const mappedSolutions = service.mapSolutions(
      SolutionServiceMocks.noSolutionsResult
    );

    expect(mappedSolutions.length).toEqual(0);
    expect((service as any).handlerService.showError).toHaveBeenCalledWith(
      errorUtil.noDataError
    );
  });

  it('getUniqueArticles - direct connection', () => {
    spyOn((translocoService as any), 'translate').withArgs('directConnection').and.returnValue("Direct connection");

    const uniqueArticles = service.getUniqueArticles(
      SolutionServiceMocks.elementsDirectConnection
      );

      expect(uniqueArticles.length).toEqual(1);
      expect(translocoService.translate).toHaveBeenCalledTimes(1);
  });

  it('getUniqueArticles', () => {
    const uniqueArticles = service.getUniqueArticles(
      SolutionServiceMocks.elementsWithArticles
    );
    
    expect(uniqueArticles.length).toEqual(2);
    expect(uniqueArticles[0].count).toEqual(1);
    expect(uniqueArticles[1].count).toEqual(2);
  });
});
