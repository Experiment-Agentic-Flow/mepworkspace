import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { NxModule } from '@nrwl/angular';
import { StoreModule } from '@ngrx/store';
import { SymbolPointsService } from './symbol-points.service';
import { SymbolPointsConfig } from '../config/symbolPointsConfig';

const config: SymbolPointsConfig = <any> {
  symbolPointsURI: 'https://symbolPointsTest'
};
describe('SymbolPointsService', () => {
  let service: SymbolPointsService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), HttpClientTestingModule],
      providers: [SymbolPointsService, {provide: SymbolPointsConfig, useFactory: () => config}]
    });
    service = TestBed.inject(SymbolPointsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getDefaultIds', ()=> {
    it('should call getDefaultIds and httpclient with correct data url', () => {
      const service: SymbolPointsService = TestBed.inject(SymbolPointsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const results = [];

      service.getDefaultIds().subscribe(result => {
        results.push(result);
      });

      const resultToReturn = <any>{
        value: 'mock user data'
      };

      const testRequest = httpTestingController.expectOne(config.symbolPointsURI + '/default/ids');
      expect(testRequest.request.method).toEqual('GET');
      testRequest.flush(resultToReturn);
      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(resultToReturn);
      expect(testRequest.request.url).toEqual(config.symbolPointsURI + '/default/ids');
    });

    it('should catchError when httpClient GET returns error', ()=> {
      const service: SymbolPointsService = TestBed.inject(SymbolPointsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const errors = [];
      service.getDefaultIds().subscribe({
        error: result => {
          errors.push(result)
        }
      });
      const testRequest = httpTestingController.expectOne(config.symbolPointsURI + '/default/ids');
      const message = "server error";
      const statusCode = 500;
      testRequest.flush(null, { status: statusCode, statusText: `${message}` });
      expect(testRequest.request.method).toEqual('GET');
      expect(errors.length).toEqual(1);
      expect(testRequest.request.url).toEqual(config.symbolPointsURI + '/default/ids');
    });
  });

  describe('getByIds', () => {
    it('should call getByIds and HTTPClient Post request with correct URL', ()=>{
      const service: SymbolPointsService = TestBed.inject(SymbolPointsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const results = [];
      const reqParams = ['1', '2'];
      service.getByIds(reqParams).subscribe(result => {
        results.push(result);
      });
      const resultToReturn = <any>{
        value: 'mock user data'
      };
      const testRequest = httpTestingController.expectOne(config.symbolPointsURI + '/list');
      expect(testRequest.request.method).toEqual('POST');
      testRequest.flush(resultToReturn);
      expect(results).toBeDefined();
      expect(results[0]).toEqual(resultToReturn);
      expect(testRequest.request.url).toEqual(config.symbolPointsURI + '/list');
    });

    it('should catchError when httpClient POST returns error', ()=> {
      const service: SymbolPointsService = TestBed.inject(SymbolPointsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const errors = [];
      const reqParams = ['1', '2'];

      service.getByIds(reqParams).subscribe({
        error: result => {
          errors.push(result);
        }
      });

      const statusCode = 500;
      const message = "server error";
      const testRequest = httpTestingController.expectOne(config.symbolPointsURI + '/list');
      expect(testRequest.request.method).toEqual('POST');
      testRequest.flush(null, {status: statusCode, statusText: message});
      expect(errors.length).toEqual(1);
      expect(testRequest.request.url).toEqual(config.symbolPointsURI + '/list');
    })
  })
});
