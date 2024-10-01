import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { JSend, SymbolPoint } from '@hcworkspace/shared/estimating/symbol-points/model';
import { SYMBOL_POINTS_BASE_URI } from '@hcworkspace/shared/estimating/symbol-points/tokens';
import { StoreModule } from '@ngrx/store';
import { SymbolPointsService } from './symbol-points.service';

describe('SymbolPointsService', () => {
  let service: SymbolPointsService;

  const symbolPointsBaseUri = 'http://symbol-points.service/symbol-pointsservice';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}), HttpClientTestingModule],
      providers: [SymbolPointsService, { provide: SYMBOL_POINTS_BASE_URI, useValue: symbolPointsBaseUri }],
    });
    service = TestBed.inject(SymbolPointsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getAllIds', () => {
    it('should call getAllIds and httpclient with correct data url', () => {
      const service: SymbolPointsService = TestBed.inject(SymbolPointsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const results = [];

      service.getAllIds().subscribe((result) => {
        results.push(result);
      });

      const resultToReturn = <any>{
        value: 'mock user data',
      };

      const testRequest = httpTestingController.expectOne(`${symbolPointsBaseUri}/symbolpoint/all/ids`);
      expect(testRequest.request.method).toEqual('GET');
      testRequest.flush(resultToReturn);
      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(resultToReturn);
    });

    it('should catchError when httpClient GET returns error', () => {
      const service: SymbolPointsService = TestBed.inject(SymbolPointsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const errors = [];
      service.getAllIds().subscribe({
        error: (result) => {
          errors.push(result);
        },
      });
      const testRequest = httpTestingController.expectOne(`${symbolPointsBaseUri}/symbolpoint/all/ids`);
      const message = 'server error';
      const statusCode = 500;
      testRequest.flush(null, { status: statusCode, statusText: `${message}` });
      expect(testRequest.request.method).toEqual('GET');
      expect(errors.length).toEqual(1);
    });
  });

  describe('getByIds', () => {
    it('should call getByIds and HTTPClient Post request with correct URL', () => {
      const service: SymbolPointsService = TestBed.inject(SymbolPointsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const results = [];
      const reqParams = ['1', '2'];
      service.getByIds(reqParams).subscribe((result) => {
        results.push(result);
      });
      const resultToReturn = <any>{
        value: 'mock user data',
      };
      const testRequest = httpTestingController.expectOne(`${symbolPointsBaseUri}/symbolpoint/list`);
      expect(testRequest.request.method).toEqual('POST');
      testRequest.flush(resultToReturn);
      expect(results).toBeDefined();
      expect(results[0]).toEqual(resultToReturn);
    });

    it('should catchError when httpClient POST returns error', () => {
      const service: SymbolPointsService = TestBed.inject(SymbolPointsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const errors = [];
      const reqParams = ['1', '2'];

      service.getByIds(reqParams).subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const statusCode = 500;
      const message = 'server error';
      const testRequest = httpTestingController.expectOne(`${symbolPointsBaseUri}/symbolpoint/list`);
      expect(testRequest.request.method).toEqual('POST');
      testRequest.flush(null, { status: statusCode, statusText: message });
      expect(errors.length).toEqual(1);
    });
  });

  describe('getCompanySettings', () => {
    it('should call getCompanySettings and httpClient GET with correct url', () => {
      const service: SymbolPointsService = TestBed.inject(SymbolPointsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const results = [];
      const symbolPointIds = <any>{
        value: 'mock user data',
      };
      service.getCompanySettings().subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${symbolPointsBaseUri}/companySetting`);
      testRequest.flush(symbolPointIds);
      expect(results).toBeDefined();
      expect(testRequest.request.method).toEqual('GET');
      expect(results[0]).toEqual(symbolPointIds);
    });

    it('should catchError when the httpClient GET throws an error', () => {
      const service: SymbolPointsService = TestBed.inject(SymbolPointsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let errors = [];

      service.getCompanySettings().subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const testRequest = httpTestingController.expectOne(`${symbolPointsBaseUri}/companySetting`);
      const message = 'Server Error';
      const code: number = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });
      expect(errors.length).toEqual(1);
      expect(testRequest.request.method).toEqual('GET');
    });
  });

  describe('saveCompanySettings', () => {
    it('should call saveCompanySettings and httpClient POST with correct url', () => {
      const service: SymbolPointsService = TestBed.inject(SymbolPointsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const results = [];
      const chosenDefaultSymbolPointIds = ['1', '2'];
      service.saveCompanySettings({ chosenDefaultSymbolPointIds }).subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${symbolPointsBaseUri}/companySetting`);

      testRequest.flush({ chosenDefaultSymbolPointIds });
      expect(results).toBeDefined();
      expect(testRequest.request.method).toEqual('POST');
      expect(results[0]).toEqual({ chosenDefaultSymbolPointIds });
    });

    it('should catchError when the httpClient POST throws an error', () => {
      const service: SymbolPointsService = TestBed.inject(SymbolPointsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let errors = [];
      const chosenDefaultSymbolPointIds = ['1', '2'];
      service.saveCompanySettings({ chosenDefaultSymbolPointIds }).subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const testRequest = httpTestingController.expectOne(`${symbolPointsBaseUri}/companySetting`);

      const message = 'Server Error';
      const code: number = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(errors.length).toEqual(1);
      expect(testRequest.request.method).toEqual('POST');
    });
  });

  describe('createCompanySymbolPoint', () => {
    it('should call symbolPoint service and return a valid symbol point', () => {
      const service: SymbolPointsService = TestBed.inject(SymbolPointsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const results = [];
      const customSymbolPoint: JSend<SymbolPoint> = {
        status: 'success',
        message: null,
        data: {
          isDefault: false,
          id: 'custom-id-1',
          name: 'Custom Test 1',
          fileType: 'svg',
          url: 'https://url.to.file',
          tags: [],
        },
      };
      service.createCompanySymbolPoint('Custom Test 1', 'content').subscribe((result) => {
        results.push(result);
      });
      const testRequest = httpTestingController.expectOne(`${symbolPointsBaseUri}/symbolpoint/`);

      testRequest.flush(customSymbolPoint);

      expect(results).toBeDefined();
      expect(testRequest.request.method).toEqual('PUT');
      expect(results[0]).toEqual(customSymbolPoint);
    });
  });

  describe('deleteSymbolPoints', () => {
    it('should call deleteSymbolPoints and httpClient DELETE with correct url', () => {
      const service: SymbolPointsService = TestBed.inject(SymbolPointsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const results = [];
      const symbolPointIds = ['1', '2'];
      service.deleteSymbolPoints(symbolPointIds).subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${symbolPointsBaseUri}/symbolpoint?ids=1&ids=2`);

      testRequest.flush({ symbolPointIds });
      expect(results).toBeDefined();
      expect(testRequest.request.method).toEqual('DELETE');
      expect(results[0]).toEqual({ symbolPointIds });
    });

    it('should catchError when the httpClient DELETE throws an error', () => {
      const service: SymbolPointsService = TestBed.inject(SymbolPointsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let errors = [];
      const symbolPointIds = ['1', '2'];
      service.deleteSymbolPoints(symbolPointIds).subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const testRequest = httpTestingController.expectOne(`${symbolPointsBaseUri}/symbolpoint?ids=1&ids=2`);

      const message = 'Server Error';
      const code: number = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(errors.length).toEqual(1);
      expect(testRequest.request.method).toEqual('DELETE');
    });
  });

  describe('updateSymbolPoint', () => {
    it('should call updateSymbolPoint and httpClient POST with correct url', () => {
      const service: SymbolPointsService = TestBed.inject(SymbolPointsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const results = [];
      const symbolPointUpdateRequest = {
        id: '1',
        name: 'Test 1',
      };
      service.updateSymbolPoint(symbolPointUpdateRequest).subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${symbolPointsBaseUri}/symbolpoint`);

      testRequest.flush({ symbolPointUpdateRequest });
      expect(results).toBeDefined();
      expect(testRequest.request.method).toEqual('POST');
      expect(results[0]).toEqual({ symbolPointUpdateRequest });
    });

    it('should catchError when the httpClient POST throws an error', () => {
      const service: SymbolPointsService = TestBed.inject(SymbolPointsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let errors = [];
      const symbolPointUpdateRequest = {
        id: '1',
        name: 'Test 1',
      };
      service.updateSymbolPoint(symbolPointUpdateRequest).subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const testRequest = httpTestingController.expectOne(`${symbolPointsBaseUri}/symbolpoint`);

      const message = 'Server Error';
      const code: number = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(errors.length).toEqual(1);
      expect(testRequest.request.method).toEqual('POST');
    });
  });
});
