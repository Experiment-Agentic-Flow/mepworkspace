/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { HttpClient } from '@angular/common/http';
import { HttpTestingController } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { Store } from '@ngrx/store';

import { ErrorHandlerService } from '@contentselectorworkspacenew/shared/error';
import * as errorUtil from '@contentselectorworkspacenew/shared/utils/error-config';
import { SolutionServiceMocks } from './solution-service.service.mocks';
import { SolutionService } from './solution-service.service';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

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

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, TranslocoTestingModule],
      providers: [
        SolutionService,
        ErrorHandlerService,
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

  it('getNoSolutionsResult', () => {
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
    expect(
      service.mapSolutions(SolutionServiceMocks.noSolutionsResult).length
    ).toEqual(0);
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
});
