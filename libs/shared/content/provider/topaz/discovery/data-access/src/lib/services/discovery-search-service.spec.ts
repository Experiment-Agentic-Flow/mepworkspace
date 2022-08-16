import { TestBed } from '@angular/core/testing';
import { of, EMPTY } from 'rxjs';
import { DiscoveryDataAccessConfig, DiscoveryDataFilter } from '../..';
import { DiscoverySearchService } from './discovery-search.service';
import { DiscoveryItemViewModel } from '../models/discovery-item-view.model';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TopazItemResponse, TopazSearchResponse } from '../models/topaz-responses.model';
import { HttpResponse } from '@angular/common/http';

const config: DiscoveryDataAccessConfig = <any>{};
let mockTopazItemResponse: TopazItemResponse;
let mappedTopazViewModel: any;

describe('DiscoverySearchService', () => {
  beforeEach(() => {
    mockTopazItemResponse = {
      componentId: 'foo1',
      componentName: 'big hammer',
      references: { upcCode: '', catalogNumber: 'abc1' },
      attributes: { material: 'spam spam bacon eggs', measureType: 'spam spam bacon eggs and spam', units: '' },
      componentGroup: 'spam spam sausage eggs spam bacon and spam',
      contributors: [
        {
          provider: 'accubid',
          version: '',
          data: <any>{ accubidLabor: 1.11, uom: 'C', uomQuantity: 100 },
          files: undefined,
        },
        {
          provider: 'traser',
          version: '',
          data: <any>{ column3Price: 11.11, uom: 'C', uomQuantity: 100, currency: 'USD' },
          files: undefined
        },
      ],
      product: {
        productId: 'abc123',
        name: 'classy hammer',
        description: 'hammer time',
        line: 'hammer line',
        class: 'classy hammer',
        type: 'hammer type',
        manufacturerName: 'MC Hammer',
        parentManufacturer: '',
        material: '',
        measureType: '',
        componentGroup: '',
        continentCode: '',
        countryCode: '',
      },
      accubid: undefined,
      traser: undefined,
    };

    mappedTopazViewModel = {
      id: 'foo1',
      fittingEntryID: 'foo1',
      manufacturerName: 'MC Hammer',
      longDescription: 'hammer time',
      size: 'big hammer',
      itemType: 'classy hammer',
      product: 'classy hammer',
      measureType: 'spam spam bacon eggs and spam',
      usCatalogueNumber: 'abc1',
      canCatalogueNumber: 'abc1',
      trimbleLabor: 1.11,
      laborUnit: 'C',
      usPrice: 11.11,
      canPrice: 11.11,
      netPrice: 11.11,
      pricePerUnit: '100',
      laborQuantity: 100,
      priceQuantity: 100,
      productLine: 'hammer line',
      productType: 'hammer type',
      materialName: 'spam spam bacon eggs',
      componentGroup: 'spam spam sausage eggs spam bacon and spam',
      currency: 'USD'
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [DiscoverySearchService, { provide: DiscoveryDataAccessConfig, useFactory: () => config }],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(DiscoverySearchService);
    expect(subject).toBeTruthy();
  });

  describe('search()', () => {
    it('should call doSearchRequests()', () => {
      const subject = TestBed.inject(DiscoverySearchService);
      const discoveryDataFilter: DiscoveryDataFilter = {
        searchWords: 'hammer',
        pageSize: 1000,
        pageNumber: 1,
        continent: 'NA',
        sort: [{ property: 'name', direction: 0 }],
      };
      const searchRequestsSpy = spyOn<any>(subject, 'doSearchRequests').and.returnValue(of(EMPTY));

      subject.search(discoveryDataFilter);

      expect(searchRequestsSpy).toHaveBeenCalledWith(discoveryDataFilter);
    });

    it('should map the array of topaz discovery items into an array of topaz item view models', () => {
      const subject = TestBed.inject(DiscoverySearchService);
      const discoveryDataFilter: DiscoveryDataFilter = {
        searchWords: 'hammer',
        pageSize: 1000,
        pageNumber: 1,
        continent: 'NA',
        sort: [{ property: 'name', direction: 0 }],
      };
      const combinedItemResponseArray: TopazItemResponse[] = [
        mockTopazItemResponse,
        { ...mockTopazItemResponse, componentId: 'foo2' },
      ];
      const mapSpy = spyOn<any>(subject, 'mapTopazResponseToViewModel').and.callThrough();
      spyOn<any>(subject, 'doSearchRequests').and.returnValue(of(combinedItemResponseArray));

      subject.search(discoveryDataFilter).subscribe((mappedResults) => {
        expect(mappedResults.length).toEqual(2);
        const found = mappedResults.find((i) => i.id === 'foo1');
        expect(found).toEqual(mappedTopazViewModel);
        expect(mapSpy).toHaveBeenCalled();
      });
    });
  });

  describe('doSearchRequests()', () => {
    it('should call doRequest() exactly once if there is only one page of search results', () => {
      const subject = TestBed.inject(DiscoverySearchService);
      const discoveryDataFilter: DiscoveryDataFilter = {
        searchWords: 'hammer',
        pageSize: 1000,
        pageNumber: 1,
        continent: 'NA',
        sort: [{ property: 'name', direction: 0 }],
      };
      const itemResponseArray: TopazItemResponse[] = [
        mockTopazItemResponse,
        { ...mockTopazItemResponse, componentId: 'foo2' },
      ];
      const mockSearchResponse = {
        pageNumber: 1,
        pageSize: 10,
        sort: null,
        itemCount: 8,
        totalPages: 0,
        totalItems: 0,
        items: itemResponseArray,
      };
      const mockHttpResponse = new HttpResponse({ status: 200, body: mockSearchResponse });
      const doRequestSpy = spyOn<any>(subject, 'doRequest').and.returnValue(of(mockHttpResponse));

      subject.doSearchRequests(discoveryDataFilter).subscribe((itemResponseArray) => {
        expect(doRequestSpy).toHaveBeenCalledTimes(1);
        expect(itemResponseArray.length).toEqual(2);
        const found = itemResponseArray.find((i) => i.componentId === 'foo1');
        expect(found).toEqual(mockTopazItemResponse);
      });
    });

    it('should call doRequest() 3 times if there are 3 pages of search results', () => {
      const subject = TestBed.inject(DiscoverySearchService);
      const discoveryDataFilter: DiscoveryDataFilter = {
        searchWords: 'hammer',
        pageSize: 1000,
        pageNumber: 1,
        continent: 'NA',
        sort: [{ property: 'name', direction: 0 }],
      };

      ///////// RESPONSE 1 /////////
      const itemResponseArray1: TopazItemResponse[] = [
        mockTopazItemResponse,
        { ...mockTopazItemResponse, componentId: 'foo2' },
      ];
      const mockSearchResponse1: TopazSearchResponse = {
        pageNumber: 1,
        pageSize: 2,
        sort: null,
        itemCount: 2,
        totalPages: 0,
        totalItems: 0,
        items: itemResponseArray1,
      };
      const mockHttpResponse1 = new HttpResponse({ status: 200, body: mockSearchResponse1 });

      ///////// RESPONSE 2 /////////
      const itemResponseArray2: TopazItemResponse[] = [
        { ...mockTopazItemResponse, componentId: 'foo3' },
        { ...mockTopazItemResponse, componentId: 'foo4' },
      ];
      const mockSearchResponse2: TopazSearchResponse = {
        ...mockSearchResponse1,
        itemCount: 2,
        pageSize: 2,
        pageNumber: 2,
        items: itemResponseArray2,
      };
      const mockHttpResponse2 = new HttpResponse({ status: 200, body: mockSearchResponse2 });

      ///////// RESPONSE 3 /////////
      const itemResponseArray3: TopazItemResponse[] = [{ ...mockTopazItemResponse, componentId: 'foo5' }];
      const mockSearchResponse3: TopazSearchResponse = {
        ...mockSearchResponse1,
        itemCount: 1,
        pageSize: 2,
        pageNumber: 3,
        items: itemResponseArray3,
      };
      const mockHttpResponse3 = new HttpResponse({ status: 200, body: mockSearchResponse3 });

      const doRequestSpy = spyOn<any>(subject, 'doRequest').and.returnValues(
        of(mockHttpResponse1),
        of(mockHttpResponse2),
        of(mockHttpResponse3)
      );

      subject.doSearchRequests(discoveryDataFilter).subscribe((combinedItemResponseArray) => {
        expect(doRequestSpy).toHaveBeenCalledTimes(3);
        expect(combinedItemResponseArray.length).toEqual(5);
        expect(combinedItemResponseArray.some((i) => i.componentId === 'foo5')).toEqual(true);
        const found = combinedItemResponseArray.find((i) => i.componentId === 'foo1');
        expect(found).toEqual(mockTopazItemResponse);
      });
    });

    it('should stop calling doRequest() if topaz provides a 204 response', () => {
      const subject = TestBed.inject(DiscoverySearchService);
      const discoveryDataFilter: DiscoveryDataFilter = {
        searchWords: 'hammer',
        pageSize: 1000,
        pageNumber: 1,
        continent: 'NA',
        sort: [{ property: 'name', direction: 0 }],
      };

      ///////// RESPONSE 1 /////////
      const itemResponseArray1: TopazItemResponse[] = [
        mockTopazItemResponse,
        { ...mockTopazItemResponse, componentId: 'foo2' },
      ];
      const mockSearchResponse1: TopazSearchResponse = {
        pageNumber: 1,
        pageSize: 2,
        sort: null,
        itemCount: 2,
        totalPages: 0,
        totalItems: 0,
        items: itemResponseArray1,
      };
      const mockHttpResponse1 = new HttpResponse({ status: 200, body: mockSearchResponse1 });

      ///////// RESPONSE 2 /////////
      const itemResponseArray2: TopazItemResponse[] = [
        { ...mockTopazItemResponse, componentId: 'foo3' },
        { ...mockTopazItemResponse, componentId: 'foo4' },
      ];
      const mockSearchResponse2: TopazSearchResponse = {
        ...mockSearchResponse1,
        itemCount: 2,
        pageSize: 2,
        pageNumber: 2,
        items: itemResponseArray2,
      };
      const mockHttpResponse2 = new HttpResponse({ status: 200, body: mockSearchResponse2 });

      ///////// RESPONSE 3 /////////
      // Edge case: we requested a page that doesn't exist and got a 204, so we should stop any further requests
      const mockHttpResponse3 = new HttpResponse({ status: 204, body: null });

      ///////// RESPONSE 4 /////////
      // This 4th http request/response should never happen
      const itemResponseArray4: TopazItemResponse[] = [{ ...mockTopazItemResponse, componentId: 'foo5' }];
      const mockSearchResponse4: TopazSearchResponse = {
        ...mockSearchResponse1,
        pageNumber: 4242,
        items: itemResponseArray4,
      };
      const mockHttpResponse4 = new HttpResponse({ status: 200, body: mockSearchResponse4 });

      const doRequestSpy = spyOn<any>(subject, 'doRequest').and.returnValues(
        of(mockHttpResponse1),
        of(mockHttpResponse2),
        of(mockHttpResponse3),
        of(mockHttpResponse4)
      );

      subject.doSearchRequests(discoveryDataFilter).subscribe((combinedItemResponseArray) => {
        expect(doRequestSpy).toHaveBeenCalledTimes(3);
        expect(doRequestSpy).not.toHaveBeenCalledTimes(4);
        expect(combinedItemResponseArray.length).toEqual(4);
        expect(combinedItemResponseArray.some((i) => i.componentId === 'foo5')).toEqual(false);
        const found = combinedItemResponseArray.find((i) => i.componentId === 'foo1');
        expect(found).toEqual(mockTopazItemResponse);
      });
    });

    it('should stop calling doRequest() and complete the expand() as a final/default behavior', () => {
      const subject = TestBed.inject(DiscoverySearchService);
      const discoveryDataFilter: DiscoveryDataFilter = {
        searchWords: 'hammer',
        pageSize: 1000,
        pageNumber: 1,
        continent: 'NA',
        sort: [{ property: 'name', direction: 0 }],
      };
      const itemResponseArray: TopazItemResponse[] = [];
      const mockSearchResponse = {
        pageNumber: 1,
        pageSize: null,
        sort: null,
        itemCount: 8,
        totalPages: 0,
        totalItems: 0,
        items: itemResponseArray,
      };
      const mockHttpResponse = new HttpResponse({ status: 200, body: mockSearchResponse });
      const doRequestSpy = spyOn<any>(subject, 'doRequest').and.returnValue(of(mockHttpResponse));

      subject.doSearchRequests(discoveryDataFilter).subscribe((itemResponseArray) => {
        expect(doRequestSpy).toHaveBeenCalledTimes(1);
        expect(itemResponseArray.length).toEqual(0);
      });
    });
  });

  describe('doRequest()', () => {
    it('should send a GET request to the components (search) endpoint and return an http response with search results', () => {
      const config = TestBed.inject(DiscoveryDataAccessConfig);
      config.topazDiscoveryURI = 'https://topazdomain/consumer/v3';
      const subject = TestBed.inject(DiscoverySearchService);
      const httpTestingController = TestBed.inject(HttpTestingController);
      const params: DiscoveryDataFilter = {
        searchWords: 'hammer',
        pageSize: 1000,
        pageNumber: 1,
        continent: 'NA',
        sort: [{ property: 'name', direction: 0 }],
      };
      const itemResponseArray: TopazItemResponse[] = [
        mockTopazItemResponse,
        { ...mockTopazItemResponse, componentId: 'foo2' },
      ];
      const mockSearchResponse = {
        pageNumber: 1,
        pageSize: 1000,
        sort: null,
        itemCount: 764,
        totalPages: 0,
        totalItems: 0,
        items: itemResponseArray,
      };
      let expectedSearchResults = null;

      subject.doRequest(params).subscribe((httpResponse) => (expectedSearchResults = httpResponse.body));
      const expectedURL = `${config.topazDiscoveryURI}/Components?Continent=${params.continent}&pageNumber=${params.pageNumber}&pageSize=${params.pageSize}&sort[property]=${params.sort[0].property}&sort[direction]=${params.sort[0].direction}&searchText=${params.searchWords}&searchMode=AND`;
      const testRequest = httpTestingController.expectOne(expectedURL);
      testRequest.flush(mockSearchResponse);

      expect(expectedSearchResults).toEqual(mockSearchResponse);
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedURL);
    });
  });

  describe('getItemDetails()', () => {
    it('should send a GET request to the component endpoint and return a mapped topaz view model', () => {
      const config = TestBed.inject(DiscoveryDataAccessConfig);
      config.topazDiscoveryURI = 'https://topazdomain/consumer/v3';
      const subject = TestBed.inject(DiscoverySearchService);
      const httpTestingController = TestBed.inject(HttpTestingController);
      const itemId = 'abc123';
      let expectedMappedItem = null;
      const mapSpy = spyOn<any>(subject, 'mapTopazResponseToViewModel').and.callThrough();

      subject.getItemDetails(itemId).subscribe((item) => (expectedMappedItem = item));
      const expectedURL = `${config.topazDiscoveryURI}/Components/${itemId}`;
      const testRequest = httpTestingController.expectOne(expectedURL);
      testRequest.flush(mockTopazItemResponse);

      expect(expectedMappedItem).toEqual(mappedTopazViewModel);
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedURL);
      expect(mapSpy).toHaveBeenCalledWith(mockTopazItemResponse);
    });

    it('should send a GET request to the component endpoint', () => {
      const config = TestBed.inject(DiscoveryDataAccessConfig);
      config.topazDiscoveryURI = 'https://topazdomain/consumer/v3';
      const subject = TestBed.inject(DiscoverySearchService);
      const httpTestingController = TestBed.inject(HttpTestingController);
      const itemId = 'abc123';
      let expectedMappedItem = null;
      const mapSpy = spyOn<any>(subject, 'mapTopazResponseToViewModel').and.callThrough();

      subject.getItemDetails(itemId, true).subscribe((item) => (expectedMappedItem = item));
      const expectedURL = `${config.topazDiscoveryURI}/Components/${itemId}`;
      const testRequest = httpTestingController.expectOne(expectedURL);
      testRequest.flush(mockTopazItemResponse);
    });
  });

  describe('getMultipleItemsDetails()', () => {
    it('should send a POST request to the component endpoint and return a list of mapped topaz view models', () => {
      const config = TestBed.inject(DiscoveryDataAccessConfig);
      config.topazDiscoveryURI = 'https://topazdomain/consumer/v3';
      const subject = TestBed.inject(DiscoverySearchService);
      const httpTestingController = TestBed.inject(HttpTestingController);
      const itemIds = ['abc', '123'];
      let expectedMappedItems = null;
      const mapSpy = spyOn<any>(subject, 'mapTopazResponseToViewModel').and.callThrough();
      const mockTopazItemResponse2 = mockTopazItemResponse;
      mockTopazItemResponse2.componentId = 'foo2';
      const mappedTopazViewModel2 = mappedTopazViewModel;
      mappedTopazViewModel2.id = 'foo2';
      mappedTopazViewModel2.fittingEntryID = 'foo2';
      const itemResponseArray = [mockTopazItemResponse, mockTopazItemResponse2];
      const mappedTopazViewModelArray = [mappedTopazViewModel, mappedTopazViewModel2];

      subject.getMultipleItemsDetails(itemIds).subscribe((items) => (expectedMappedItems = items));
      const expectedURL = `${config.topazDiscoveryURI}/Components`;
      const testRequest = httpTestingController.expectOne(expectedURL);
      testRequest.flush({ items: itemResponseArray });

      expect(expectedMappedItems).toEqual(mappedTopazViewModelArray); 
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(expectedURL);
      expect(testRequest.request.body).toEqual({ ComponentIds: itemIds });
      expect(mapSpy).toHaveBeenCalledTimes(2);
    });
  });

  describe('mapTopazToSearchResultViewModel()', () => {
    it('should return an empty object if the response item is null', () => {
      const subject = TestBed.inject(DiscoverySearchService);
      const result = subject.mapTopazResponseToViewModel(null);
      expect(result).toEqual(<DiscoveryItemViewModel>{});
    });

    it('should map "componentId" to "id" and "fittingEntryID"', () => {
      const subject = TestBed.inject(DiscoverySearchService);
      const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);
      expect(result.id).toEqual(mockTopazItemResponse.componentId);
      expect(result.fittingEntryID).toEqual(mockTopazItemResponse.componentId);
    });

    it('should map "manufacturerName" to "manufacturerName"', () => {
      const subject = TestBed.inject(DiscoverySearchService);
      const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);
      expect(result.manufacturerName).toEqual(mockTopazItemResponse.product.manufacturerName);
    });

    it('should map "description" to "longDescription"', () => {
      const subject = TestBed.inject(DiscoverySearchService);
      const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);
      expect(result.longDescription).toEqual(mockTopazItemResponse.product.description);
    });

    it('should map "measureType" to "measureType"', () => {
      const subject = TestBed.inject(DiscoverySearchService);
      const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);
      expect(result.measureType).toEqual(mockTopazItemResponse.attributes.measureType);
    });

    it('should map "productClass" to "itemType" and "product"', () => {
      const subject = TestBed.inject(DiscoverySearchService);
      const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);
      expect(result.itemType).toEqual(mockTopazItemResponse.product.class);
      expect(result.product).toEqual(mockTopazItemResponse.product.class);
    });

    it('should map "catalogNumber" to "usCatalogueNumber" and "canCatalogueNumber"', () => {
      const subject = TestBed.inject(DiscoverySearchService);
      const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);
      expect(result.usCatalogueNumber).toEqual(mockTopazItemResponse.references.catalogNumber);
      expect(result.canCatalogueNumber).toEqual(mockTopazItemResponse.references.catalogNumber);
    });

    describe('accubid mappings', () => {
      it('should not set any accubid data on the view model if no accubid data in the response', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        const mockModified: TopazItemResponse = { ...mockTopazItemResponse };
        mockModified.contributors = [];
        const result = subject.mapTopazResponseToViewModel(mockModified);
        expect('trimbleLabor' in result).toEqual(false);
        expect('laborUnit' in result).toEqual(false);
        expect('laborQuantity' in result).toEqual(false);
      });

      it('should map "accubidLabor" to "trimbleLabor"', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);
        expect(result.trimbleLabor).toEqual(mockTopazItemResponse.accubid.accubidLabor);
      });

      it('should map "uom" to "laborUnit"', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        mockTopazItemResponse.contributors[0].data = { accubidLabor: 1.11, uom: 'M' } as any;
        const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);
        expect(result.laborUnit).toEqual(mockTopazItemResponse.accubid.uom);
      });

      it('should remove whitespace when mapping "uom" to "laborUnit"', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        mockTopazItemResponse.contributors[0].data = { accubidLabor: 1.11, uom: 'M ' } as any;
        const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);
        expect(result.laborUnit).toEqual('M');
      });

      it('should map "uomQuantity" to "laborQuantity"', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        mockTopazItemResponse.contributors[0].data = { accubidLabor: 1.11, uom: 'M', uomQuantity: 1000 } as any;
        const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);
        expect(result.laborQuantity).toEqual(1000);
      });

      it('should map "product.line" to "productLine"', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);
        expect(result.productLine).toEqual("hammer line");
      });

      it('should map "attributes.material" to "materialName"', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);
        expect(result.materialName).toEqual("spam spam bacon eggs");
      });
    });

    describe('trade service mappings', () => {
      it('should not set any trade service data on the view model if no trade service data in the response', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        const mockModified: TopazItemResponse = { ...mockTopazItemResponse };
        mockModified.contributors = [
          { provider: 'accubid', version: '', data: <any>{ accubidLabor: 1.11, uom: 'C' }, files: undefined },
        ];
        const result = subject.mapTopazResponseToViewModel(mockModified);
        expect('usPrice' in result).toEqual(false);
        expect('canPrice' in result).toEqual(false);
        expect('netPrice' in result).toEqual(false);
        expect('priceQuantity' in result).toEqual(false);
        expect(result.pricePerUnit).toEqual('100'); // This comes from the "fallback" option to use accubid uom
      });

      it('should map "column3Price" to "usPrice", "canPrice", and "netPrice"', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);
        expect(result.usPrice).toEqual(mockTopazItemResponse.traser.column3Price);
        expect(result.canPrice).toEqual(mockTopazItemResponse.traser.column3Price);
        expect(result.netPrice).toEqual(mockTopazItemResponse.traser.column3Price);
      });

      it('should map "uom" to "pricePerUnit"', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        mockTopazItemResponse.contributors = [
          {
            provider: 'traser',
            version: '',
            data: <any>{ column3Price: 11.11, uom: 'M', uomQuantity: 100 },
            files: undefined,
          },
        ];
        const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);
        expect(result.pricePerUnit).toEqual('1000');
      });

      it('should map "uom" to "pricePerUnit" when the uom contains white space', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        mockTopazItemResponse.contributors = [
          {
            provider: 'traser',
            version: '',
            data: <any>{ column3Price: 11.11, uom: 'C ', uomQuantity: 100 },
            files: undefined,
          },
        ];
        const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);
        expect(result.pricePerUnit).toEqual('100');
      });

      it('should map "uomQuantity" to "priceQuantity"', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        mockTopazItemResponse.contributors = [
          {
            provider: 'traser',
            version: '',
            data: <any>{ column3Price: 11.11, uom: 'C', uomQuantity: 200 },
            files: undefined,
          },
        ];
        const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);
        expect(result.priceQuantity).toEqual(200);
      });
    });

    describe('pricePerUnit fallbacks for variance in UOM values', () => {
      it('should set "pricePerUnit" based on accubid UOM if trade service does not have a UOM and has a valid UOM', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        const mockModified: TopazItemResponse = { ...mockTopazItemResponse };
        mockModified.contributors = [
          { provider: 'accubid', version: '', data: <any>{ accubidLabor: 5, uom: 'C' }, files: undefined },
          { provider: 'traser', version: '', data: <any>{ column3Price: 11.11, uom: undefined }, files: undefined },
        ];
        const result = subject.mapTopazResponseToViewModel(mockModified);
        expect(result.pricePerUnit).toEqual('100'); // UOM is "C" which translates to 100
      });

      it('should not set "pricePerUnit" based on accubid UOM if trade service does not have a UOM but UOM is unknown', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        const mockModified: TopazItemResponse = { ...mockTopazItemResponse };
        mockModified.contributors = [
          { provider: 'accubid', version: '', data: <any>{ accubidLabor: 5, uom: 'asdf' }, files: undefined },
          { provider: 'traser', version: '', data: <any>{ column3Price: 11.11, uom: undefined }, files: undefined },
        ];
        const result = subject.mapTopazResponseToViewModel(mockModified);
        expect(result.pricePerUnit).toBeFalsy();
      });

      it('should not set "pricePerUnit" based on accubid UOM if trade service has a UOM', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);
        mockTopazItemResponse.contributors = [
          { provider: 'accubid', version: '', data: <any>{ accubidLabor: 5, uom: 'E' }, files: undefined },
          { provider: 'traser', version: '', data: <any>{ column3Price: 11.11, uom: 'C' }, files: undefined },
        ];
        expect(result.pricePerUnit).toEqual('100');
      });

      it('should set "pricePerUnit" based on accubid UOM if trade service UOM is smaller', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        mockTopazItemResponse.contributors = [
          { provider: 'accubid', version: '', data: <any>{ accubidLabor: 5, uom: 'C' }, files: undefined },
          { provider: 'traser', version: '', data: <any>{ column3Price: 11.11, uom: 'E' }, files: undefined },
        ];
        const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);
        expect(result.pricePerUnit).toEqual('100');
      });

      it('should set "pricePerUnit" based on the trade service UOM if accubid UOM is smaller', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        mockTopazItemResponse.contributors = [
          { provider: 'accubid', version: '', data: <any>{ accubidLabor: 5, uom: 'E' }, files: undefined },
          { provider: 'traser', version: '', data: <any>{ column3Price: 11.11, uom: 'C' }, files: undefined },
        ];
        const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);
        expect(result.pricePerUnit).toEqual('100');
      });
    });

    describe('Apply price/labor factors for variance in UOM values', () => {
      it('should apply a "labor" factor using the trade service UOM if accubid UOM is smaller', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        mockTopazItemResponse.contributors = [
          { provider: 'accubid', version: '', data: <any>{ accubidLabor: 5, uom: 'E' }, files: undefined },
          { provider: 'traser', version: '', data: <any>{ column3Price: 11.11, uom: 'C' }, files: undefined },
        ];
        const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);

        expect(result.trimbleLabor).toEqual(500);
      });

      it('should apply a "price" factor using the accubid UOM if trade service UOM is smaller', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        mockTopazItemResponse.contributors = [
          { provider: 'accubid', version: '', data: <any>{ accubidLabor: 5, uom: 'C' }, files: undefined },
          { provider: 'traser', version: '', data: <any>{ column3Price: 5, uom: 'E' }, files: undefined },
        ];
        const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);

        expect(result.usPrice).toEqual(500);
        expect(result.canPrice).toEqual(500);
        expect(result.netPrice).toEqual(500);
      });
    });

    describe('de-duplication of manufacturer names', () => {
      it('should remove a duplicated manufacturer name if formatted like "company - company"', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        const mockModified: TopazItemResponse = { ...mockTopazItemResponse };
        mockModified.product.manufacturerName = 'company - company';
        const result = subject.mapTopazResponseToViewModel(mockModified);
        expect(result.manufacturerName).toEqual('company');
      });

      it('should not remove anything from manufacturer name if formatted like "companyA - companyB"', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        const mockModified: TopazItemResponse = { ...mockTopazItemResponse };
        const expected = 'companyA - companyB';
        mockModified.product.manufacturerName = expected;
        const result = subject.mapTopazResponseToViewModel(mockModified);
        expect(result.manufacturerName).toEqual(expected);
      });

      it('should not remove anything from manufacturer name if there is no manufacturer name', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        const mockModified: TopazItemResponse = { ...mockTopazItemResponse };
        mockModified.product.manufacturerName = undefined;
        const result = subject.mapTopazResponseToViewModel(mockModified);
        expect(result.manufacturerName).toEqual(undefined);
      });
    });
  });

  describe('formatPricePerUnit()', () => {
    it('should return a stringified whole number if numeric input', () => {
      const subject = TestBed.inject(DiscoverySearchService);
      const result = subject.formatPricePerUnit('1000.0000');
      expect(result).toEqual('1000');
    });

    it('should return the input value if fractional decimal numeric input', () => {
      const subject = TestBed.inject(DiscoverySearchService);
      const result = subject.formatPricePerUnit('1.2');
      expect(result).toEqual('1.2');
    });

    it('should return the input value if non-numeric input', () => {
      const subject = TestBed.inject(DiscoverySearchService);
      const result = subject.formatPricePerUnit('cowbell');
      expect(result).toEqual('cowbell');
    });
  });

  describe('determineSize()', () => {
    it('should return "No Size" if the input value is null', () => {
      const subject = TestBed.inject(DiscoverySearchService);
      const result = subject.determineSize(null);
      expect(result).toEqual('No Size');
    });

    it('should return "No Size" if the input value is "NULL"', () => {
      const subject = TestBed.inject(DiscoverySearchService);
      const result = subject.determineSize('NULL');
      expect(result).toEqual('No Size');
    });
  });

  describe('getValueAsTranslatedString', () => {
    it('should return undefined if value is undefined  , ', () => {
      const subject: any = TestBed.inject(DiscoverySearchService);
      const returnedValue = subject.getValueAsTranslatedString(undefined);

      expect(returnedValue).toEqual(undefined);
    });

    it('should return "" if a blank string ', () => {
      const subject: any = TestBed.inject(DiscoverySearchService);
      const returnedValue = subject.getValueAsTranslatedString('');

      expect(returnedValue).toEqual('');
    });

    it('should return a the string passed in if value is a string ', () => {
      const subject: any = TestBed.inject(DiscoverySearchService);
      const returnedValue = subject.getValueAsTranslatedString('TEST');

      expect(returnedValue).toEqual('TEST');
    });

    it('should return the master value if value passed in is an object, ', () => {
      const subject: any = TestBed.inject(DiscoverySearchService);
      const returnedValue = subject.getValueAsTranslatedString({
        master: 'master description',
        en: 'en description',
      });

      expect(returnedValue).toEqual('master description');
    });

    it('should return the en value if value passed in is an object and master is blank, ', () => {
      const subject: any = TestBed.inject(DiscoverySearchService);
      const returnedValue = subject.getValueAsTranslatedString({
        master: '',
        en: 'en description',
      });

      expect(returnedValue).toEqual('en description');
    });

    it('should return an empty string if the value passed in is an object and master and en is blank, ', () => {
      const subject: any = TestBed.inject(DiscoverySearchService);
      const returnedValue = subject.getValueAsTranslatedString({
        master: '',
        en: '',
      });

      expect(returnedValue).toEqual('');
    });
  });
});
