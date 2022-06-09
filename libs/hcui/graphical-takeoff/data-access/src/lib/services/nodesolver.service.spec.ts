/* eslint-disable prefer-arrow/prefer-arrow-functions */
/* eslint-disable @typescript-eslint/consistent-type-assertions */
import { TestBed } from '@angular/core/testing';
import { NxModule } from '@nrwl/angular';
import { StoreModule } from '@ngrx/store';
import { HttpClient } from '@angular/common/http';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { NodeSolverService } from './nodesolver.service';
import { Observable, of } from 'rxjs';
import { Injectable } from '@angular/core';
import { LogsFacade } from '@hcworkspace/logger';
import { GraphicalTakeoffConfig } from '../config/graphical-takeoff-config';

@Injectable()
class MockHttpClient {
  post(): Observable<any> {
    return of({});
  }
}

const config: GraphicalTakeoffConfig = <any>{
  nodesolverURI: 'https://nodeSolverTest',
};

describe('NodeSolverService', () => {
  let service: NodeSolverService;

  beforeEach(() => {
    const logsFacade: LogsFacade = <any>{
      saveLog() {},
    };
    TestBed.configureTestingModule({});

    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), HttpClientTestingModule],
      providers: [
        NodeSolverService,
        { provide: GraphicalTakeoffConfig, useFactory: () => config },
        { provide: LogsFacade, useFactory: () => logsFacade },
        { provide: HttpClient, useClass: MockHttpClient },
      ],
    });

    service = TestBed.inject(NodeSolverService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getNode', () => {
    it('should call an http post when calling getNode', async () => {
      const payload = {};
      const spy = spyOn(service['http'], 'post').and.returnValue(of(payload));
      service.getSolution(payload).subscribe(() => {
        expect(spy).toHaveBeenCalled();
      });
    });

    it('should check request details while get solutions', () => {
      const payload = {};
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const results = [];

      service.getSolution(payload).subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(config.nodesolverURI + '/api/v1/nodesolver/nodes');

      expect(results).toBeDefined();
      expect(results[0]).toBeDefined();

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.nodesolverURI + '/api/v1/nodesolver/nodes');
      expect(testRequest.request.body).toEqual("{}");
      expect(testRequest.request.responseType).toEqual('text' as 'json');
    });

    it('should catchError when an error occurs while get solutions', () => {
      const payload = {};
      const logsFacade: LogsFacade = TestBed.inject(LogsFacade);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const requestUri = config.nodesolverURI + '/api/v1/nodesolver/nodes';
      const handleErrorSpy = spyOn(logsFacade, 'saveLog');

      const errors = [];
      service.getSolution(payload).subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const testRequest = httpTestingController.expectOne(requestUri);

      const message = 'Internal Server Error';
      const code = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(errors.length).toEqual(1);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(requestUri);

      const expectedError = `Http failure response for ${requestUri}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(`get nodes failed: ${expectedError}`, 'error');
    });
  });
});
