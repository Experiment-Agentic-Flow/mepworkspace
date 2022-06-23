import { TestBed } from '@angular/core/testing';
import { of, EMPTY } from 'rxjs';
import { TopazDataAccessConfig, TopazDataFilter } from '../..';
import { TopazSearchService } from './topaz-search.service';
import { TopazItemViewModel } from '../models/topaz-item-view.model';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TopazItemResponse, TopazSearchResponse } from '../models/topaz-responses.model';
import { HttpResponse } from '@angular/common/http';

const config: TopazDataAccessConfig = <any>{};
let mockTopazItemResponse: TopazItemResponse;
let mappedTopazViewModel: any;

describe('TopazSearchService', () => {
  beforeEach(() => {
    mockTopazItemResponse = {
      componentId: 'foo1',
      componentName: 'big hammer',
      catalogNumber: 'abc1',
      manufacturerName: 'MC Hammer',
      productClass: 'classy hammer',
      productName: 'hammy the hammer',
      productLine: 'ham and eggs',
      productType: 'spam and eggs',
      material: 'spam spam bacon eggs',
      measureType: 'spam spam bacon eggs and spam',
      componentGroup: 'spam spam sausage eggs spam bacon and spam',
      description: 'hammer time',
      accubid: { accubidLabor: 1.11, uom: 'C', uomQuantity: 100 },
      traser: { column3Price: 11.11, uom: 'C', uomQuantity: 100 },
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
      priceQuantity: 100,
      laborQuantity: 100,
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [TopazSearchService, { provide: TopazDataAccessConfig, useFactory: () => config }],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(TopazSearchService);
    expect(subject).toBeTruthy();
  });

  describe('search()', () => {
    it('should call doSearchRequests()', () => {
      const subject = TestBed.inject(TopazSearchService);
      const topazDataFilter: TopazDataFilter = { searchWords: 'hammer', pageSize: 1000, pageNumber: 1 };
      const searchRequestsSpy = spyOn<any>(subject, 'doSearchRequests').and.returnValue(of(EMPTY));

      subject.search(topazDataFilter);

      expect(searchRequestsSpy).toHaveBeenCalledWith(topazDataFilter);
    });

    it('should map the array of topaz items into an array of topaz item view models', () => {
      const subject = TestBed.inject(TopazSearchService);
      const topazDataFilter: TopazDataFilter = { searchWords: 'hammer', pageSize: 1000, pageNumber: 1 };
      const combinedItemResponseArray: TopazItemResponse[] = [
        mockTopazItemResponse,
        { ...mockTopazItemResponse, componentId: 'foo2' },
      ];
      const mapSpy = spyOn<any>(subject, 'mapTopazResponseToViewModel').and.callThrough();
      spyOn<any>(subject, 'doSearchRequests').and.returnValue(of(combinedItemResponseArray));

      subject.search(topazDataFilter).subscribe((mappedResults) => {
        expect(mappedResults.length).toEqual(2);
        const found = mappedResults.find((i) => i.id === 'foo1');
        expect(found).toEqual(mappedTopazViewModel);
        expect(mapSpy).toHaveBeenCalled();
      });
    });
  });

  describe('doSearchRequests()', () => {
    it('should call doRequest() exactly once if there is only one page of search results', () => {
      const subject = TestBed.inject(TopazSearchService);
      const topazDataFilter: TopazDataFilter = { searchWords: 'hammer', pageSize: 10, pageNumber: 1 };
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

      subject.doSearchRequests(topazDataFilter).subscribe((itemResponseArray) => {
        expect(doRequestSpy).toHaveBeenCalledTimes(1);
        expect(itemResponseArray.length).toEqual(2);
        const found = itemResponseArray.find((i) => i.componentId === 'foo1');
        expect(found).toEqual(mockTopazItemResponse);
      });
    });

    it('should call doRequest() 3 times if there are 3 pages of search results', () => {
      const subject = TestBed.inject(TopazSearchService);
      const topazDataFilter: TopazDataFilter = { searchWords: 'hammer', pageSize: 2, pageNumber: 1 };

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

      subject.doSearchRequests(topazDataFilter).subscribe((combinedItemResponseArray) => {
        expect(doRequestSpy).toHaveBeenCalledTimes(3);
        expect(combinedItemResponseArray.length).toEqual(5);
        expect(combinedItemResponseArray.some((i) => i.componentId === 'foo5')).toEqual(true);
        const found = combinedItemResponseArray.find((i) => i.componentId === 'foo1');
        expect(found).toEqual(mockTopazItemResponse);
      });
    });

    it('should stop calling doRequest() if topaz provides a 204 response', () => {
      const subject = TestBed.inject(TopazSearchService);
      const topazDataFilter: TopazDataFilter = { searchWords: 'hammer', pageSize: 2, pageNumber: 1 };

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

      subject.doSearchRequests(topazDataFilter).subscribe((combinedItemResponseArray) => {
        expect(doRequestSpy).toHaveBeenCalledTimes(3);
        expect(doRequestSpy).not.toHaveBeenCalledTimes(4);
        expect(combinedItemResponseArray.length).toEqual(4);
        expect(combinedItemResponseArray.some((i) => i.componentId === 'foo5')).toEqual(false);
        const found = combinedItemResponseArray.find((i) => i.componentId === 'foo1');
        expect(found).toEqual(mockTopazItemResponse);
      });
    });

    it('should stop calling doRequest() and complete the expand() as a final/default behavior', () => {
      const subject = TestBed.inject(TopazSearchService);
      const topazDataFilter: TopazDataFilter = { searchWords: 'hammer', pageSize: 10, pageNumber: 1 };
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

      subject.doSearchRequests(topazDataFilter).subscribe((itemResponseArray) => {
        expect(doRequestSpy).toHaveBeenCalledTimes(1);
        expect(itemResponseArray.length).toEqual(0);
      });
    });
  });

  describe('doRequest()', () => {
    it('should send a GET request to the components (search) endpoint and return an http response with search results', () => {
      const config = TestBed.inject(TopazDataAccessConfig);
      config.topazURI = 'https://topazdomain/consumer/v3';
      const subject = TestBed.inject(TopazSearchService);
      const httpTestingController = TestBed.inject(HttpTestingController);
      const params = { searchWords: 'hammer', pageSize: 1000, pageNumber: 1 };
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
      const expectedURL = `${config.topazURI}/Components?pageNumber=${params.pageNumber}&pageSize=${params.pageSize}&searchText=${params.searchWords}&searchMode=AND`;
      const testRequest = httpTestingController.expectOne(expectedURL);
      testRequest.flush(mockSearchResponse);

      expect(expectedSearchResults).toEqual(mockSearchResponse);
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedURL);
    });
  });

  describe('getItemDetails()', () => {
    it('should send a GET request to the component endpoint and return a mapped topaz view model', () => {
      const config = TestBed.inject(TopazDataAccessConfig);
      config.topazURI = 'https://topazdomain/consumer/v3';
      const subject = TestBed.inject(TopazSearchService);
      const httpTestingController = TestBed.inject(HttpTestingController);
      const itemId = 'abc123';
      let expectedMappedItem = null;
      const mapSpy = spyOn<any>(subject, 'mapTopazResponseToViewModel').and.callThrough();

      subject.getItemDetails(itemId).subscribe((item) => (expectedMappedItem = item));
      const expectedURL = `${config.topazURI}/Components/${itemId}`;
      const testRequest = httpTestingController.expectOne(expectedURL);
      testRequest.flush(mockTopazItemResponse);

      expect(expectedMappedItem).toEqual(mappedTopazViewModel);
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedURL);
      expect(mapSpy).toHaveBeenCalledWith(mockTopazItemResponse);
    });
  });

  describe('getMulitpleItemsDetails()', () => {
    it('should return mocked data', () => {
      const subject = TestBed.inject(TopazSearchService);
    
      const itemIds = ['comp1', 'comp2', 'comp3'];
      let expectedMappedItem = null;
     
      const emits = [];
      subject.getMulitpleItemsDetails(itemIds).subscribe((item) => emits.push(item));     

      expect(emits[0]).toEqual([
        {
          componentId: "503a3d7a-ca50-4218-b2fb-6962ff7154ec",
          componentName: "3/4\"",
          catalogNumber: "SCH16B",
          productName: "1-Piece Strut Clamp - Zinc Plated",
          productLine: "Zinc Plated Steel Strut Clamps",
          productClass: "Clamps",
          productType: "1-Piece Strut Clamp",
          manufacturerName: "ERICO",
          description: "1-Piece Strut Clamp - Zinc Plated",
          material: "Steel",
          measureType: "Count",
          componentGroup: "Hangers",
          accubid: {
              description: "1-Piece Strut Clamp - Zinc Plated",
              attributes: "3/4\"",
              uom: "C",
              uomQuantity: 100,
              accubidLabor: "5.1000",
              accubidAdd25Percent: "6.375000",
              accubidAdd50Percent: "7.65000"
          },
          traser: {
              column3Price: "172.6200",
              listPrice: "172.6200",
              currency: "USD",
              priceEffectiveDate: "2019-12-04T00:00:00Z",
              priceStatus: "",
              uom: "C",
              uomQuantity: 100,
              packageType: "BX",
              packageUom: "EA",
              packageQuantity: "100.0000"
          }
        },
        {
            componentId: "c562041d-7894-4996-bba7-8d31b3f23459",
            componentName: "1-5/8\" D",
            catalogNumber: "B24-120-GLV",
            productName: "1-5/8\" W Channel Solid - Steel Pre-Galvanized 14 Gauge 10' Lengths",
            productLine: "Pre-Galvanized Steel Strut & Fittings",
            productClass: "Metal Framing Channel",
            productType: "Solid Channel",
            manufacturerName: "B-Line",
            description: "1-5/8\" W Channel Solid - Steel Pre-Galvanized 14 Gauge 10' Lengths",
            material: "Steel",
            measureType: "Count",
            componentGroup: "Hardware",
            accubid: {
                description: "1-5/8\" W Channel Solid - Steel Pre-Galvanized 14 Gauge 10' Lengths",
                attributes: "1-5/8\" D",
                uom: "C",
                uomQuantity: 100,
                accubidLabor: "10.0000",
                accubidAdd25Percent: "12.500000",
                accubidAdd50Percent: "15.00000"
            },
            traser: {
                column3Price: "488.0000",
                listPrice: "488.0000",
                currency: "USD",
                priceEffectiveDate: "2020-10-19T00:00:00Z",
                priceStatus: "",
                uom: "C",
                uomQuantity: 100,
                packageType: "PK",
                packageUom: "EA",
                packageQuantity: "500.0000"
            }
        },
        {
            componentId: "ec3b6a65-903c-4461-9c46-a9989d802429",
            componentName: "3/8-16 x 2-1/4\"",
            catalogNumber: "7410SD1",
            productName: "Stud (Wedge) Anchor - Plated Steel",
            productLine: "Plated Steel Anchors",
            productClass: "Anchors",
            productType: "Wedge Anchor",
            manufacturerName: "Powers Fasteners",
            description: "Stud (Wedge) Anchor - Plated Steel",
            material: "Steel",
            measureType: "Count",
            componentGroup: "Hardware",
            accubid: {
                description: "Stud (Wedge) Anchor - Plated Steel",
                attributes: "3/8-16 x 2-1/4\"",
                uom: "C",
                uomQuantity: 100,
                accubidLabor: "12.0000",
                accubidAdd25Percent: "15.000000",
                accubidAdd50Percent: "18.00000"
            },
            traser: {
                column3Price: "53.5754",
                listPrice: "53.5754",
                currency: "USD",
                priceEffectiveDate: "2020-08-01T00:00:00Z",
                priceStatus: "",
                uom: "C",
                uomQuantity: 100,
                packageType: "PK",
                packageUom: "EA",
                packageQuantity: "50.0000"
            }
        }
      ]);
   
    });
  });

  describe('mapTopazToSearchResultViewModel()', () => {
    it('should return an empty object if the response item is null', () => {
      const subject = TestBed.inject(TopazSearchService);
      const result = subject.mapTopazResponseToViewModel(null);
      expect(result).toEqual(<TopazItemViewModel>{});
    });

    it('should map "componentId" to "id" and "fittingEntryID"', () => {
      const subject = TestBed.inject(TopazSearchService);
      const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);
      expect(result.id).toEqual(mockTopazItemResponse.componentId);
      expect(result.fittingEntryID).toEqual(mockTopazItemResponse.componentId);
    });

    it('should map "manufacturerName" to "manufacturerName"', () => {
      const subject = TestBed.inject(TopazSearchService);
      const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);
      expect(result.manufacturerName).toEqual(mockTopazItemResponse.manufacturerName);
    });

    it('should map "description" to "longDescription"', () => {
      const subject = TestBed.inject(TopazSearchService);
      const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);
      expect(result.longDescription).toEqual(mockTopazItemResponse.description);
    });

    it('should map "measureType" to "measureType"', () => {
      const subject = TestBed.inject(TopazSearchService);
      const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);
      expect(result.measureType).toEqual(mockTopazItemResponse.measureType);
    });

    it('should map "productClass" to "itemType" and "product"', () => {
      const subject = TestBed.inject(TopazSearchService);
      const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);
      expect(result.itemType).toEqual(mockTopazItemResponse.productClass);
      expect(result.product).toEqual(mockTopazItemResponse.productClass);
    });

    it('should map "catalogNumber" to "usCatalogueNumber" and "canCatalogueNumber"', () => {
      const subject = TestBed.inject(TopazSearchService);
      const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);
      expect(result.usCatalogueNumber).toEqual(mockTopazItemResponse.catalogNumber);
      expect(result.canCatalogueNumber).toEqual(mockTopazItemResponse.catalogNumber);
    });

    describe('accubid mappings', () => {
      it('should not set any accubid data on the view model if no accubid data in the response', () => {
        const subject = TestBed.inject(TopazSearchService);
        const mockModified: TopazItemResponse = { ...mockTopazItemResponse };
        delete mockModified.accubid;
        const result = subject.mapTopazResponseToViewModel(mockModified);
        expect('trimbleLabor' in result).toEqual(false);
        expect('laborUnit' in result).toEqual(false);
        expect('laborQuantity' in result).toEqual(false);
      });

      it('should map "accubidLabor" to "trimbleLabor"', () => {
        const subject = TestBed.inject(TopazSearchService);
        const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);
        expect(result.trimbleLabor).toEqual(mockTopazItemResponse.accubid.accubidLabor);
      });

      it('should map "uom" to "laborUnit"', () => {
        const subject = TestBed.inject(TopazSearchService);
        mockTopazItemResponse.accubid.uom = 'M';
        const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);
        expect(result.laborUnit).toEqual(mockTopazItemResponse.accubid.uom);
      });

      it('should remove whitespace when mapping "uom" to "laborUnit"', () => {
        const subject = TestBed.inject(TopazSearchService);
        mockTopazItemResponse.accubid.uom = 'C ';
        const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);
        expect(result.laborUnit).toEqual('C');
      });

      it('should map "uomQuantity" to "laborQuantity"', () => {
        const subject = TestBed.inject(TopazSearchService);
        mockTopazItemResponse.accubid.uomQuantity = 100;
        const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);
        expect(result.laborQuantity).toEqual(100);
      });
    });

    describe('trade service mappings', () => {
      it('should not set any trade service data on the view model if no trade service data in the response', () => {
        const subject = TestBed.inject(TopazSearchService);
        const mockModified: TopazItemResponse = { ...mockTopazItemResponse };
        delete mockModified.traser;
        const result = subject.mapTopazResponseToViewModel(mockModified);
        expect('usPrice' in result).toEqual(false);
        expect('canPrice' in result).toEqual(false);
        expect('netPrice' in result).toEqual(false);
        expect('priceQuantity' in result).toEqual(false);
        expect(result.pricePerUnit).toEqual('100'); // This comes from the "fallback" option to use accubid uom
      });

      it('should map "column3Price" to "usPrice", "canPrice", and "netPrice"', () => {
        const subject = TestBed.inject(TopazSearchService);
        const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);
        expect(result.usPrice).toEqual(mockTopazItemResponse.traser.column3Price);
        expect(result.canPrice).toEqual(mockTopazItemResponse.traser.column3Price);
        expect(result.netPrice).toEqual(mockTopazItemResponse.traser.column3Price);
      });

      it('should map "uom" to "pricePerUnit"', () => {
        const subject = TestBed.inject(TopazSearchService);
        const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);
        mockTopazItemResponse.traser.uom = 'C';
        expect(result.pricePerUnit).toEqual('100');
      });

      it('should map "uom" to "pricePerUnit" when the uom contains white space', () => {
        const subject = TestBed.inject(TopazSearchService);
        const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);
        mockTopazItemResponse.traser.uom = ' C ';
        expect(result.pricePerUnit).toEqual('100');
      });

      it('should map "priceQuantity" to "uomQuantity"', () => {
        const subject = TestBed.inject(TopazSearchService);
        const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);
        mockTopazItemResponse.traser.uomQuantity = 100;
        expect(result.priceQuantity).toEqual(100);
      });

      it('should set "priceQuantity" to undefined when uomQuantity not present', () => {
        const subject = TestBed.inject(TopazSearchService);
        const mockModified: TopazItemResponse = { ...mockTopazItemResponse };
        delete mockModified.traser.uomQuantity;
        const result = subject.mapTopazResponseToViewModel(mockModified);
        expect(result.priceQuantity).toEqual(undefined);
      });
    });

    describe('pricePerUnit fallbacks for variance in UOM values', () => {
      it('should set "pricePerUnit" based on accubid UOM if trade service does not have a UOM and has a valid UOM', () => {
        const subject = TestBed.inject(TopazSearchService);
        const mockModified: TopazItemResponse = { ...mockTopazItemResponse };
        delete mockModified.traser.uom;
        const result = subject.mapTopazResponseToViewModel(mockModified);
        expect(result.pricePerUnit).toEqual('100'); // UOM is "C" which translates to 100
      });

      it('should not set "pricePerUnit" based on accubid UOM if trade service does not have a UOM but UOM is unknown', () => {
        const subject = TestBed.inject(TopazSearchService);
        const mockModified: TopazItemResponse = { ...mockTopazItemResponse };
        delete mockModified.traser.uom;
        mockModified.accubid.uom = 'asdf';
        const result = subject.mapTopazResponseToViewModel(mockModified);
        expect(result.pricePerUnit).toEqual(mockTopazItemResponse.traser.uom);
      });

      it('should not set "pricePerUnit" based on accubid UOM if trade service has a UOM', () => {
        const subject = TestBed.inject(TopazSearchService);
        const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);
        mockTopazItemResponse.accubid.uom = 'E';
        mockTopazItemResponse.traser.uom = 'C';
        expect(result.pricePerUnit).toEqual('100');
      });

      it('should set "pricePerUnit" based on accubid UOM if trade service UOM is smaller', () => {
        const subject = TestBed.inject(TopazSearchService);
        mockTopazItemResponse.traser.uom = 'E'; // 1
        mockTopazItemResponse.accubid.uom = 'C'; // 100
        const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);
        expect(result.pricePerUnit).toEqual('100');
      });

      it('should set "pricePerUnit" based on the trade service UOM if accubid UOM is smaller', () => {
        const subject = TestBed.inject(TopazSearchService);
        mockTopazItemResponse.traser.uom = 'C'; // 1
        mockTopazItemResponse.accubid.uom = 'E'; // 100
        const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);
        expect(result.pricePerUnit).toEqual('100');
      });
    });

    describe('Apply price/labor factors for variance in UOM values', () => {
      it('should apply a "labor" factor using the trade service UOM if accubid UOM is smaller', () => {
        const subject = TestBed.inject(TopazSearchService);
        mockTopazItemResponse.traser.uom = 'C'; // 100
        mockTopazItemResponse.accubid.uom = 'E'; // 1
        mockTopazItemResponse.accubid.accubidLabor = 5;
        const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);

        expect(result.trimbleLabor).toEqual(500);
      });

      it('should apply a "price" factor using the accubid UOM if trade service UOM is smaller', () => {
        const subject = TestBed.inject(TopazSearchService);
        mockTopazItemResponse.traser.uom = 'E'; // 1
        mockTopazItemResponse.accubid.uom = 'C'; // 100
        mockTopazItemResponse.traser.column3Price = 5;
        const result = subject.mapTopazResponseToViewModel(mockTopazItemResponse);

        expect(result.usPrice).toEqual(500);
        expect(result.canPrice).toEqual(500);
        expect(result.netPrice).toEqual(500);
      });
    });

    describe('de-duplication of manufacturer names', () => {
      it('should remove a duplicated manufacturer name if formatted like "company - company"', () => {
        const subject = TestBed.inject(TopazSearchService);
        const mockModified: TopazItemResponse = { ...mockTopazItemResponse };
        mockModified.manufacturerName = 'company - company';
        const result = subject.mapTopazResponseToViewModel(mockModified);
        expect(result.manufacturerName).toEqual('company');
      });

      it('should not remove anything from manufacturer name if formatted like "companyA - companyB"', () => {
        const subject = TestBed.inject(TopazSearchService);
        const mockModified: TopazItemResponse = { ...mockTopazItemResponse };
        const expected = 'companyA - companyB';
        mockModified.manufacturerName = expected;
        const result = subject.mapTopazResponseToViewModel(mockModified);
        expect(result.manufacturerName).toEqual(expected);
      });

      it('should not remove anything from manufacturer name if there is no manufacturer name', () => {
        const subject = TestBed.inject(TopazSearchService);
        const mockModified: TopazItemResponse = { ...mockTopazItemResponse };
        delete mockModified.manufacturerName;
        const result = subject.mapTopazResponseToViewModel(mockModified);
        expect(result.manufacturerName).toEqual(undefined);
      });
    });
  });

  describe('formatPricePerUnit()', () => {
    it('should return a stringified whole number if numeric input', () => {
      const subject = TestBed.inject(TopazSearchService);
      const result = subject.formatPricePerUnit('1000.0000');
      expect(result).toEqual('1000');
    });

    it('should return the input value if fractional decimal numeric input', () => {
      const subject = TestBed.inject(TopazSearchService);
      const result = subject.formatPricePerUnit('1.2');
      expect(result).toEqual('1.2');
    });

    it('should return the input value if non-numeric input', () => {
      const subject = TestBed.inject(TopazSearchService);
      const result = subject.formatPricePerUnit('cowbell');
      expect(result).toEqual('cowbell');
    });
  });

  describe('determineSize()', () => {
    it('should return "No Size" if the input value is null', () => {
      const subject = TestBed.inject(TopazSearchService);
      const result = subject.determineSize(null);
      expect(result).toEqual('No Size');
    });

    it('should return "No Size" if the input value is "NULL"', () => {
      const subject = TestBed.inject(TopazSearchService);
      const result = subject.determineSize('NULL');
      expect(result).toEqual('No Size');
    });
  });

  describe('getValueAsTranslatedString', () => {
    it('should return undefined if value is undefined  , ', () => {
      const subject: any = TestBed.inject(TopazSearchService);
      const returnedValue = subject.getValueAsTranslatedString(undefined);

      expect(returnedValue).toEqual(undefined);
    });

    it('should return "" if a blank string ', () => {
      const subject: any = TestBed.inject(TopazSearchService);
      const returnedValue = subject.getValueAsTranslatedString('');

      expect(returnedValue).toEqual('');
    });

    it('should return a the string passed in if value is a string ', () => {
      const subject: any = TestBed.inject(TopazSearchService);
      const returnedValue = subject.getValueAsTranslatedString('TEST');

      expect(returnedValue).toEqual('TEST');
    });

    it('should return the master value if value passed in is an object, ', () => {
      const subject: any = TestBed.inject(TopazSearchService);
      const returnedValue = subject.getValueAsTranslatedString({
        master: 'master description',
        en: 'en description',
      });

      expect(returnedValue).toEqual('master description');
    });

    it('should return the en value if value passed in is an object and master is blank, ', () => {
      const subject: any = TestBed.inject(TopazSearchService);
      const returnedValue = subject.getValueAsTranslatedString({
        master: '',
        en: 'en description',
      });

      expect(returnedValue).toEqual('en description');
    });

    it('should return an empty string if the value passed in is an object and master and en is blank, ', () => {
      const subject: any = TestBed.inject(TopazSearchService);
      const returnedValue = subject.getValueAsTranslatedString({
        master: '',
        en: '',
      });

      expect(returnedValue).toEqual('');
    });
  });
});
