import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SYMBOL_POINTS_BASE_URI } from '@hcworkspace/shared/estimating/symbol-points/tokens';
import { StoreModule } from '@ngrx/store';
import { SymbolPointsService } from './symbol-points.service';
import { SymbolPointResponse } from '@hcworkspace/shared/estimating/symbol-points/model';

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

      const testRequest = httpTestingController.expectOne(`${symbolPointsBaseUri}/all/ids`);
      expect(testRequest.request.method).toEqual('GET');
      testRequest.flush(resultToReturn);
      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(resultToReturn);
      expect(testRequest.request.url).toEqual(`${symbolPointsBaseUri}/all/ids`);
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
      const testRequest = httpTestingController.expectOne(`${symbolPointsBaseUri}/all/ids`);
      const message = 'server error';
      const statusCode = 500;
      testRequest.flush(null, { status: statusCode, statusText: `${message}` });
      expect(testRequest.request.method).toEqual('GET');
      expect(errors.length).toEqual(1);
      expect(testRequest.request.url).toEqual(`${symbolPointsBaseUri}/all/ids`);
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
      const testRequest = httpTestingController.expectOne(`${symbolPointsBaseUri}/list`);
      expect(testRequest.request.method).toEqual('POST');
      testRequest.flush(resultToReturn);
      expect(results).toBeDefined();
      expect(results[0]).toEqual(resultToReturn);
      expect(testRequest.request.url).toEqual(`${symbolPointsBaseUri}/list`);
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
      const testRequest = httpTestingController.expectOne(`${symbolPointsBaseUri}/list`);
      expect(testRequest.request.method).toEqual('POST');
      testRequest.flush(null, { status: statusCode, statusText: message });
      expect(errors.length).toEqual(1);
      expect(testRequest.request.url).toEqual(`${symbolPointsBaseUri}/list`);
    });
  });

  describe('getSelectedSymbolPoints', () => {
    it('should call getSelectedSymbolPoints and httpClient GET with correct url', () => {
      const service: SymbolPointsService = TestBed.inject(SymbolPointsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const results = [];
      const symbolPointIds = <any>{
        value: 'mock user data',
      };
      service.getSelectedSymbolPointsIds().subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${symbolPointsBaseUri}/UserSetting`);
      testRequest.flush(symbolPointIds);
      expect(results).toBeDefined();
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${symbolPointsBaseUri}/UserSetting`);
      expect(results[0]).toEqual(symbolPointIds);
    });

    it('should catchError when the httpClient GET throws an error', () => {
      const service: SymbolPointsService = TestBed.inject(SymbolPointsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let errors = [];

      service.getSelectedSymbolPointsIds().subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const testRequest = httpTestingController.expectOne(`${symbolPointsBaseUri}/UserSetting`);
      const message = 'Server Error';
      const code: number = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });
      expect(errors.length).toEqual(1);
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${symbolPointsBaseUri}/UserSetting`);
    });
  });

  describe('saveSelectedSymbolPoints', () => {
    it('should call saveSelectedSymbolPoints and httpClient POST with correct url', () => {
      const service: SymbolPointsService = TestBed.inject(SymbolPointsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const results = [];
      const symbolPointIds = <any>{
        value: 'mock user data',
      };
      service.getSelectedSymbolPointsIds().subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${symbolPointsBaseUri}/UserSetting`);
      testRequest.flush(symbolPointIds);
      expect(results).toBeDefined();
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${symbolPointsBaseUri}/UserSetting`);
      expect(results[0]).toEqual(symbolPointIds);
    });

    it('should catchError when the httpClient POST throws an error', () => {
      const service: SymbolPointsService = TestBed.inject(SymbolPointsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let errors = [];
      const symbolPointIDs: string[] = ['1', '2'];
      service.saveSelectedSymbolPoints(symbolPointIDs).subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const testRequest = httpTestingController.expectOne(`${symbolPointsBaseUri}/UserSetting`);

      const message = 'Server Error';
      const code: number = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(errors.length).toEqual(1);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${symbolPointsBaseUri}/UserSetting`);
    });
  });

  describe('getCompanySelectedSymbolPointsIds', () => {
    it('should call getCompanySelectedSymbolPointsIds and httpClient GET with correct url', () => {
      const service: SymbolPointsService = TestBed.inject(SymbolPointsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const results = [];
      const symbolPointIds = <any>{
        value: 'mock user data',
      };
      service.getCompanySelectedSymbolPointsIds().subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${symbolPointsBaseUri}/CompanySetting`);
      testRequest.flush(symbolPointIds);
      expect(results).toBeDefined();
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${symbolPointsBaseUri}/CompanySetting`);
      expect(results[0]).toEqual(symbolPointIds);
    });

    it('should catchError when the httpClient GET throws an error', () => {
      const service: SymbolPointsService = TestBed.inject(SymbolPointsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let errors = [];

      service.getCompanySelectedSymbolPointsIds().subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const testRequest = httpTestingController.expectOne(`${symbolPointsBaseUri}/CompanySetting`);
      const message = 'Server Error';
      const code: number = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });
      expect(errors.length).toEqual(1);
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${symbolPointsBaseUri}/CompanySetting`);
    });
  });

  describe('saveCompanySelectedSymbolPointIds', () => {
    it('should call saveCompanySelectedSymbolPointIds and httpClient POST with correct url', () => {
      const service: SymbolPointsService = TestBed.inject(SymbolPointsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const results = [];
      const symbolPointIds = <any>{
        value: 'mock user data',
      };
      service.getCompanySelectedSymbolPointsIds().subscribe((result) => {
        results.push(result);
      });
      const testRequest = httpTestingController.expectOne(`${symbolPointsBaseUri}/CompanySetting`);
      testRequest.flush(symbolPointIds);
      expect(results).toBeDefined();
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${symbolPointsBaseUri}/CompanySetting`);
      expect(results[0]).toEqual(symbolPointIds);
    });

    it('should catchError when the httpClient POST throws an error', () => {
      const service: SymbolPointsService = TestBed.inject(SymbolPointsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let errors = [];
      const symbolPointIDs: string[] = ['1', '2'];
      service.saveCompanySelectedSymbolPointIds(symbolPointIDs, true).subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const testRequest = httpTestingController.expectOne(`${symbolPointsBaseUri}/CompanySetting`);

      const message = 'Server Error';
      const code: number = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(errors.length).toEqual(1);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${symbolPointsBaseUri}/CompanySetting`);
    });
  });

  describe('createCompanySymbolPoint', () => {
    it('should call symbolPoint service and return a valid symbol point', () => {
      const service: SymbolPointsService = TestBed.inject(SymbolPointsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const results = [];
      const customSymbolPoint: SymbolPointResponse = {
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
      const testRequest = httpTestingController.expectOne(`${symbolPointsBaseUri}`);

      testRequest.flush(customSymbolPoint);

      expect(results).toBeDefined();
      expect(testRequest.request.method).toEqual('PUT');
      expect(testRequest.request.url).toEqual(`${symbolPointsBaseUri}`);
      expect(results[0]).toEqual(customSymbolPoint);
    });
  });
});
