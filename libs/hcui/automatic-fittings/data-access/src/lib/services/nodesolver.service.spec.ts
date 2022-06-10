/* eslint-disable @typescript-eslint/consistent-type-assertions */
import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { LogsFacade } from '@hcworkspace/logger';
import { NxModule } from '@nrwl/angular';
import { StoreModule } from '@ngrx/store';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { NodeSolverService } from './nodesolver.service';
import { AutoFittingsConfig } from '../config/auto-fittings.config';


describe('NodeSolverService', () => {
  let service: NodeSolverService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    const logsFacade: LogsFacade = <any>{
      saveLog() {},
    };
    const config: AutoFittingsConfig = <any>{
      nodeSolverURI: 'https://nodeSolverTest',
    };
    TestBed.configureTestingModule({});

    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), HttpClientTestingModule],
      providers: [
        NodeSolverService,
        { provide: AutoFittingsConfig, useFactory: () => config },
        { provide: LogsFacade, useFactory: () => logsFacade },
      ],
    });

    service = TestBed.inject(NodeSolverService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getSolution', () => {
    it('should check request details while get solutions', () => {
      const payload = {};
      const results = [];
      const config = TestBed.inject(AutoFittingsConfig);
      config.nodeSolverURI = 'https://nodeSolverTest';

      service.getSolution(payload).subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(config.nodeSolverURI + '/api/v1/nodesolver/nodes');
      testRequest.flush(payload);

      expect(results).toBeDefined();
      expect(results[0]).toBeDefined();

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.nodeSolverURI + '/api/v1/nodesolver/nodes');
      expect(testRequest.request.body).toEqual(payload);
      expect(testRequest.request.responseType).toEqual('json');
    });

    it('should catchError when an error occurs while get solutions', () => {
      const payload = {};
      const config = TestBed.inject(AutoFittingsConfig);
      config.nodeSolverURI = 'https://nodeSolverTest';

      const requestUri = config.nodeSolverURI + '/api/v1/nodesolver/nodes';

      let errors = [];
      service.getSolution(payload).subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const testRequest = httpTestingController.expectOne(requestUri);

      const message = 'Internal Server Error';
      const code = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(requestUri);
    });
  });
});
