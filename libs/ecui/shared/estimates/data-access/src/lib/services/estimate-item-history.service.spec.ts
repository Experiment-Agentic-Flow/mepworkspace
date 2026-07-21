import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { EstimatesConfig } from '../config/estimate.config';
import { EstimateItemHistoryService } from './estimate-item-history.service';

describe('EstimateItemHistoryService', () => {
  const config: EstimatesConfig = <any>{
    estimateItemURI: 'https://dev-eihTest',
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: EstimatesConfig, useFactory: () => config },
      ],
    })
  );

  describe('component creation', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      const service = TestBed.inject(EstimateItemHistoryService);
      expect(service).toBeTruthy();
    });
  });

  describe('getItemsHistory', () => {
    it('should get items history when server returns empty results', () => {
      const service = TestBed.inject(EstimateItemHistoryService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const itemIds = ['1', '2', '3'];
      const emptyPageResponse = { totalElements: 0, items: [], itemCount: 0, totalPages: 0 };
      const emittedValues: any[] = [];
      service.getItemsHistory(itemIds).subscribe((result) => {
        emittedValues.push(result);
      });

      const testRequest = httpTestingController.expectOne(
        (req) =>
          req.url === `${config.estimateItemURI}/history` &&
          req.params.getAll('itemIds').length === 3 &&
          req.params.getAll('itemIds').includes('1') &&
          req.params.getAll('itemIds').includes('2') &&
          req.params.getAll('itemIds').includes('3')
      );
      testRequest.flush(emptyPageResponse);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${config.estimateItemURI}/history`);
      expect(testRequest.request.params.getAll('itemIds')).toEqual(itemIds);
      expect(testRequest.request.params.get('pageNumber')).toEqual('1');
      expect(testRequest.request.params.get('pageSize')).toEqual('50');
      expect(emittedValues.length).toBe(1);
      expect(emittedValues[0]).toEqual([]);
    });

    it('should return items when server returns a single page of results', () => {
      const service = TestBed.inject(EstimateItemHistoryService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const itemIds = ['1', '2'];
      const mockItems = [
        { id: 'a', field: 'value1' },
        { id: 'b', field: 'value2' },
      ] as any[];
      const singlePageResponse = { totalElements: 2, items: mockItems, itemCount: 2, totalPages: 1 };
      const emittedValues: any[] = [];
      service.getItemsHistory(itemIds).subscribe((result) => {
        emittedValues.push(result);
      });

      const testRequest = httpTestingController.expectOne(
        (req) => req.url === `${config.estimateItemURI}/history` && req.params.getAll('itemIds').length === 2
      );
      testRequest.flush(singlePageResponse);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.params.getAll('itemIds')).toEqual(itemIds);
      expect(testRequest.request.params.get('pageNumber')).toEqual('1');
      expect(testRequest.request.params.get('pageSize')).toEqual('50');
      expect(emittedValues.length).toBe(1);
      expect(emittedValues[0]).toEqual(mockItems);
    });

    it('should use custom languageId from localStorage in Accept-Language header', () => {
      const service = TestBed.inject(EstimateItemHistoryService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const customLanguageId = 'es-ES';
      jest.spyOn(Storage.prototype, 'getItem').mockReturnValue(customLanguageId);

      const itemIds = ['1', '2'];
      const emptyPageResponse = { totalElements: 0, items: [], itemCount: 0, totalPages: 0 };
      const emittedValues: any[] = [];
      service.getItemsHistory(itemIds).subscribe((result) => {
        emittedValues.push(result);
      });

      const testRequest = httpTestingController.expectOne(
        (req) => req.url === `${config.estimateItemURI}/history` && req.params.getAll('itemIds').length === 2
      );

      expect(testRequest.request.headers.get('Accept-Language')).toEqual(customLanguageId);
      expect(testRequest.request.headers.get('X-Application')).toEqual('EstimationConstruct');
      expect(testRequest.request.headers.get('Content-Type')).toEqual('application/json');
      expect(testRequest.request.method).toEqual('GET');

      testRequest.flush(emptyPageResponse);

      expect(emittedValues.length).toBe(1);
      expect(emittedValues[0]).toEqual([]);
    });

    it('should use default en-US Accept-Language header when no languageId in localStorage', () => {
      const service = TestBed.inject(EstimateItemHistoryService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      jest.spyOn(Storage.prototype, 'getItem').mockReturnValue(null);

      const itemIds = ['1'];
      const emptyPageResponse = { totalElements: 0, items: [], itemCount: 0, totalPages: 0 };
      service.getItemsHistory(itemIds).subscribe();

      const testRequest = httpTestingController.expectOne((req) => req.url === `${config.estimateItemURI}/history`);

      expect(testRequest.request.headers.get('Accept-Language')).toEqual('en-US');
      expect(testRequest.request.headers.get('X-Application')).toEqual('EstimationConstruct');
      expect(testRequest.request.headers.get('Content-Type')).toEqual('application/json');

      testRequest.flush(emptyPageResponse);
    });
  });
});

// No need to derive from CurdServiceStub since EihSvc doesn't have normal CRUD
export class EstimateItemHistoryServiceStub {
  static provide() {
    return { provide: EstimateItemHistoryService, useFactory: () => new EstimateItemHistoryServiceStub() };
  }
  getForEstimate(estimateId: string) {
    return of([]);
  }
  getItemsHistory(itemIds: string[]) {
    return of([[]]);
  }
}
