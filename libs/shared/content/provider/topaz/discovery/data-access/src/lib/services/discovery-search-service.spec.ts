import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ClassificationsResponse, SearchResponse } from '@hcworkspace/shared/content/provider/model';
import {
  DiscoveryItemResponse,
  DiscoveryItemViewModel,
  DiscoveryResultFilterResponse,
  DiscoverySearchFilter,
} from '@hcworkspace/shared/content/provider/topaz/discovery/model';

import { DiscoveryDataAccessConfig } from '../config/discovery-data-access.config';
import { DiscoverySearchService } from './discovery-search.service';

describe('DiscoverySearchService', () => {
  let mockDiscoveryItemResponse: DiscoveryItemResponse;
  let mappedDiscoveryViewModel: any;

  beforeEach(() => {
    const config: DiscoveryDataAccessConfig = <any>{};

    mockDiscoveryItemResponse = {
      componentId: 'foo1',
      componentName: 'big hammer',
      references: { upcCode: '', catalogNumber: 'abc1', internalSources: ['BuildingData'] },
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
          files: undefined,
        },
        {
          provider: 'materia',
          version: '',
          data: <any>{ column3Price: 12.11, uom: 'C', uomQuantity: 100, currency: 'USD' },
          files: undefined,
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

    mappedDiscoveryViewModel = {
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
      currency: 'USD',
      modelSources: [],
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
    it('should send request to search for discovery items', () => {
      const searchOptions = <DiscoverySearchFilter>{
        filters: [
          {
            property: 'ContinentCode',
            values: ['NA'],
          },
          {
            property: 'TradeDisciplines',
            values: ['electrical'],
          },
        ],
        search: {
          mode: 'end',
          text: 'steel',
        },
      };
      const config = TestBed.inject(DiscoveryDataAccessConfig);
      config.topazDiscoveryURI = 'https://discoveryURI';
      const subject = TestBed.inject(DiscoverySearchService);
      const emits = [];
      subject.search(1, 60, searchOptions).subscribe((items) => emits.push(items));

      const httpTestingController = TestBed.inject(HttpTestingController);
      const expectedURL = `${config.topazDiscoveryURI}/discovery/v3/componentSearches?pageNumber=1&pageSize=60`;
      const testRequest = httpTestingController.expectOne(expectedURL);
      const expectedResult = <SearchResponse<DiscoveryItemResponse>>{};
      testRequest.flush(expectedResult);

      expect(emits[0]).toEqual(expectedResult);
      expect(testRequest.request.url).toEqual(expectedURL);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.body).toEqual(searchOptions);
    });

    it('should send request to search for discovery items with maximum 100 pagesize', () => {
      const searchOptions = <DiscoverySearchFilter>{
        filters: [
          {
            property: 'ContinentCode',
            values: ['NA'],
          },
          {
            property: 'TradeDisciplines',
            values: ['electrical'],
          },
        ],
        search: {
          mode: 'end',
          text: 'steel',
        },
      };
      const config = TestBed.inject(DiscoveryDataAccessConfig);
      config.topazDiscoveryURI = 'https://discoveryURI';
      const subject = TestBed.inject(DiscoverySearchService);
      const emits = [];
      subject.search(1, 105, searchOptions).subscribe((items) => emits.push(items));

      const httpTestingController = TestBed.inject(HttpTestingController);
      const expectedURL = `${config.topazDiscoveryURI}/discovery/v3/componentSearches?pageNumber=1&pageSize=100`;
      const testRequest = httpTestingController.expectOne(expectedURL);
      const expectedResult = <SearchResponse<DiscoveryItemResponse>>{};
      testRequest.flush(expectedResult);

      expect(emits[0]).toEqual(expectedResult);
      expect(testRequest.request.url).toEqual(expectedURL);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.body).toEqual(searchOptions);
    });
  });

  describe('getResultFilters()', () => {
    it('should send request to get item details', () => {
      const config = TestBed.inject(DiscoveryDataAccessConfig);
      config.topazDiscoveryURI = 'https://discoveryURI';
      const subject = TestBed.inject(DiscoverySearchService);
      const emits = [];
      const searchOptions = {
        filters: [{ property: 'itemType', values: ['cable'] }],
        search: { mode: 'end', text: 'steel' },
      };
      subject.getResultFilters(['itemType'], searchOptions).subscribe((details) => emits.push(details));

      const httpTestingController = TestBed.inject(HttpTestingController);
      const expectedURL = `${config.topazDiscoveryURI}/discovery/v3/componentFilters?fields=${['itemType']}`;
      const testRequest = httpTestingController.expectOne(expectedURL);
      const expectedResult = {} as DiscoveryResultFilterResponse;
      testRequest.flush(expectedResult);

      expect(emits[0]).toEqual(expectedResult);
      expect(testRequest.request.url).toEqual(expectedURL);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.body).toEqual(searchOptions);
    });
  });

  describe('getItemDetails()', () => {
    it('should send request to get item details', () => {
      const config = TestBed.inject(DiscoveryDataAccessConfig);
      config.topazDiscoveryURI = 'https://discoveryURI';
      const subject = TestBed.inject(DiscoverySearchService);
      const emits = [];
      subject.getItemDetails('1').subscribe((details) => emits.push(details));

      const httpTestingController = TestBed.inject(HttpTestingController);
      const expectedURL = `${config.topazDiscoveryURI}/discovery/v3/Components/1`;
      const testRequest = httpTestingController.expectOne(expectedURL);
      const expectedResult = <DiscoveryItemResponse>{};
      testRequest.flush(expectedResult);

      expect(emits[0]).toEqual(expectedResult);
      expect(testRequest.request.url).toEqual(expectedURL);
      expect(testRequest.request.method).toEqual('GET');
    });
  });

  describe('getMultipleItemsDetails()', () => {
    it('should send a POST request to the component endpoint and return a list of mapped topaz view models', () => {
      const config = TestBed.inject(DiscoveryDataAccessConfig);
      config.topazDiscoveryURI = 'https://discoveryUri';
      const subject = TestBed.inject(DiscoverySearchService);
      const httpTestingController = TestBed.inject(HttpTestingController);
      const itemIds = ['abc', '123'];
      let expectedMappedItems = null;
      const mapSpy = spyOn<any>(subject, 'mapTopazResponseToViewModel').and.callThrough();
      const mockTopazItemResponse2 = mockDiscoveryItemResponse;
      mockTopazItemResponse2.componentId = 'foo2';

      const mappedTopazViewModel2 = mappedDiscoveryViewModel;
      mappedTopazViewModel2.id = 'foo2';
      mappedTopazViewModel2.fittingEntryID = 'foo2';
      mappedTopazViewModel2.modelSources = ['buildingData', 'materia'];

      const itemResponseArray = [mockDiscoveryItemResponse, mockTopazItemResponse2];
      const mappedTopazViewModelArray = [mappedDiscoveryViewModel, mappedTopazViewModel2];

      subject.getMultipleItemsDetails(itemIds).subscribe((items) => (expectedMappedItems = items));
      const expectedURL = `${config.topazDiscoveryURI}/discovery/v3/Components`;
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
      const result = subject.mapTopazResponseToViewModel(mockDiscoveryItemResponse);
      expect(result.id).toEqual(mockDiscoveryItemResponse.componentId);
      expect(result.fittingEntryID).toEqual(mockDiscoveryItemResponse.componentId);
    });

    it('should map "manufacturerName" to "manufacturerName"', () => {
      const subject = TestBed.inject(DiscoverySearchService);
      const result = subject.mapTopazResponseToViewModel(mockDiscoveryItemResponse);
      expect(result.manufacturerName).toEqual(mockDiscoveryItemResponse.product.manufacturerName);
    });

    it('should map "description" to "longDescription"', () => {
      const subject = TestBed.inject(DiscoverySearchService);
      const result = subject.mapTopazResponseToViewModel(mockDiscoveryItemResponse);
      expect(result.longDescription).toEqual(mockDiscoveryItemResponse.product.description);
    });

    it('should map "measureType" to "measureType"', () => {
      const subject = TestBed.inject(DiscoverySearchService);
      const result = subject.mapTopazResponseToViewModel(mockDiscoveryItemResponse);
      expect(result.measureType).toEqual(mockDiscoveryItemResponse.attributes.measureType);
    });

    it('should map "productClass" to "itemType" and "product"', () => {
      const subject = TestBed.inject(DiscoverySearchService);
      const result = subject.mapTopazResponseToViewModel(mockDiscoveryItemResponse);
      expect(result.itemType).toEqual(mockDiscoveryItemResponse.product.class);
      expect(result.product).toEqual(mockDiscoveryItemResponse.product.class);
    });

    it('should map "catalogNumber" to "usCatalogueNumber" and "canCatalogueNumber"', () => {
      const subject = TestBed.inject(DiscoverySearchService);
      const result = subject.mapTopazResponseToViewModel(mockDiscoveryItemResponse);
      expect(result.usCatalogueNumber).toEqual(mockDiscoveryItemResponse.references.catalogNumber);
      expect(result.canCatalogueNumber).toEqual(mockDiscoveryItemResponse.references.catalogNumber);
    });

    describe('accubid mappings', () => {
      it('should not set any accubid data on the view model if no accubid data in the response', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        const mockModified: DiscoveryItemResponse = { ...mockDiscoveryItemResponse };
        mockModified.contributors = [];
        const result = subject.mapTopazResponseToViewModel(mockModified);
        expect('trimbleLabor' in result).toEqual(false);
        expect('laborUnit' in result).toEqual(false);
        expect('laborQuantity' in result).toEqual(false);
      });

      it('should not set any accubid data on the view model if undefined contributors in the response', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        const mockModified: DiscoveryItemResponse = { ...mockDiscoveryItemResponse };
        mockModified.contributors = undefined;
        const result = subject.mapTopazResponseToViewModel(mockModified);
        expect('trimbleLabor' in result).toEqual(false);
        expect('laborUnit' in result).toEqual(false);
        expect('laborQuantity' in result).toEqual(false);
      });

      it('should map "accubidLabor" to "trimbleLabor"', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        const result = subject.mapTopazResponseToViewModel(mockDiscoveryItemResponse);
        expect(result.trimbleLabor).toEqual(mockDiscoveryItemResponse.accubid.accubidLabor);
      });

      it('should map "uom" to "laborUnit"', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        mockDiscoveryItemResponse.contributors[0].data = { accubidLabor: 1.11, uom: 'M' } as any;
        const result = subject.mapTopazResponseToViewModel(mockDiscoveryItemResponse);
        expect(result.laborUnit).toEqual(mockDiscoveryItemResponse.accubid.uom);
      });

      it('should remove whitespace when mapping "uom" to "laborUnit"', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        mockDiscoveryItemResponse.contributors[0].data = { accubidLabor: 1.11, uom: 'M ' } as any;
        const result = subject.mapTopazResponseToViewModel(mockDiscoveryItemResponse);
        expect(result.laborUnit).toEqual('M');
      });

      it('should map "uomQuantity" to "laborQuantity"', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        mockDiscoveryItemResponse.contributors[0].data = { accubidLabor: 1.11, uom: 'M', uomQuantity: 1000 } as any;
        const result = subject.mapTopazResponseToViewModel(mockDiscoveryItemResponse);
        expect(result.laborQuantity).toEqual(1000);
      });

      it('should map "product.line" to "productLine"', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        const result = subject.mapTopazResponseToViewModel(mockDiscoveryItemResponse);
        expect(result.productLine).toEqual('hammer line');
      });

      it('should map "attributes.material" to "materialName"', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        const result = subject.mapTopazResponseToViewModel(mockDiscoveryItemResponse);
        expect(result.materialName).toEqual('spam spam bacon eggs');
      });
    });

    describe('trade service mappings', () => {
      it('should not set any trade service data on the view model if no trade service data in the response', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        const mockModified: DiscoveryItemResponse = { ...mockDiscoveryItemResponse };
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

      it('should not set any trade service data on the view model if undefined contributors in the response', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        const mockModified: DiscoveryItemResponse = { ...mockDiscoveryItemResponse };
        mockModified.contributors = undefined;
        const result = subject.mapTopazResponseToViewModel(mockModified);
        expect('usPrice' in result).toEqual(false);
        expect('canPrice' in result).toEqual(false);
        expect('netPrice' in result).toEqual(false);
        expect('pricePerUnit' in result).toEqual(false);
        expect('priceQuantity' in result).toEqual(false);
        expect('currency' in result).toEqual(false);
      });

      it('should map "column3Price" to "usPrice", "canPrice", and "netPrice"', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        const result = subject.mapTopazResponseToViewModel(mockDiscoveryItemResponse);
        expect(result.usPrice).toEqual(mockDiscoveryItemResponse.traser.column3Price);
        expect(result.canPrice).toEqual(mockDiscoveryItemResponse.traser.column3Price);
        expect(result.netPrice).toEqual(mockDiscoveryItemResponse.traser.column3Price);
      });

      it('should map "uom" to "pricePerUnit"', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        mockDiscoveryItemResponse.contributors = [
          {
            provider: 'traser',
            version: '',
            data: <any>{ column3Price: 11.11, uom: 'M', uomQuantity: 100 },
            files: undefined,
          },
        ];
        const result = subject.mapTopazResponseToViewModel(mockDiscoveryItemResponse);
        expect(result.pricePerUnit).toEqual('1000');
      });

      it('should map "uom" to "pricePerUnit" when the uom contains white space', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        mockDiscoveryItemResponse.contributors = [
          {
            provider: 'traser',
            version: '',
            data: <any>{ column3Price: 11.11, uom: 'C ', uomQuantity: 100 },
            files: undefined,
          },
        ];
        const result = subject.mapTopazResponseToViewModel(mockDiscoveryItemResponse);
        expect(result.pricePerUnit).toEqual('100');
      });

      it('should map "uomQuantity" to "priceQuantity"', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        mockDiscoveryItemResponse.contributors = [
          {
            provider: 'traser',
            version: '',
            data: <any>{ column3Price: 11.11, uom: 'C', uomQuantity: 200 },
            files: undefined,
          },
        ];
        const result = subject.mapTopazResponseToViewModel(mockDiscoveryItemResponse);
        expect(result.priceQuantity).toEqual(200);
      });
    });

    describe('pricePerUnit fallbacks for variance in UOM values', () => {
      it('should set "pricePerUnit" based on accubid UOM if trade service does not have a UOM and has a valid UOM', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        const mockModified: DiscoveryItemResponse = { ...mockDiscoveryItemResponse };
        mockModified.contributors = [
          { provider: 'accubid', version: '', data: <any>{ accubidLabor: 5, uom: 'C' }, files: undefined },
          { provider: 'traser', version: '', data: <any>{ column3Price: 11.11, uom: undefined }, files: undefined },
        ];
        const result = subject.mapTopazResponseToViewModel(mockModified);
        expect(result.pricePerUnit).toEqual('100'); // UOM is "C" which translates to 100
      });

      it('should set "pricePerUnit" based on traser UOM if accubid does not have a UOM and has a valid UOM', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        const mockModified: DiscoveryItemResponse = { ...mockDiscoveryItemResponse };
        mockModified.contributors = [
          { provider: 'accubid', version: '', data: <any>{ accubidLabor: 5, uom: undefined }, files: undefined },
          { provider: 'traser', version: '', data: <any>{ column3Price: 11.11, uom: 'M' }, files: undefined },
        ];
        const result = subject.mapTopazResponseToViewModel(mockModified);
        expect(result.pricePerUnit).toEqual('1000'); // UOM is "M" which translates to 1000
      });

      it('should not set "pricePerUnit" based on accubid UOM if trade service does not have a UOM but UOM is unknown', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        const mockModified: DiscoveryItemResponse = { ...mockDiscoveryItemResponse };
        mockModified.contributors = [
          { provider: 'accubid', version: '', data: <any>{ accubidLabor: 5, uom: 'asdf' }, files: undefined },
          { provider: 'traser', version: '', data: <any>{ column3Price: 11.11, uom: undefined }, files: undefined },
        ];
        const result = subject.mapTopazResponseToViewModel(mockModified);
        expect(result.pricePerUnit).toBeFalsy();
      });

      it('should not set "pricePerUnit" based on accubid UOM if trade service has a UOM', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        const result = subject.mapTopazResponseToViewModel(mockDiscoveryItemResponse);
        mockDiscoveryItemResponse.contributors = [
          { provider: 'accubid', version: '', data: <any>{ accubidLabor: 5, uom: 'E' }, files: undefined },
          { provider: 'traser', version: '', data: <any>{ column3Price: 11.11, uom: 'C' }, files: undefined },
        ];
        expect(result.pricePerUnit).toEqual('100');
      });

      it('should set "pricePerUnit" based on accubid UOM if trade service UOM is smaller', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        mockDiscoveryItemResponse.contributors = [
          { provider: 'accubid', version: '', data: <any>{ accubidLabor: 5, uom: 'C' }, files: undefined },
          { provider: 'traser', version: '', data: <any>{ column3Price: 11.11, uom: 'E' }, files: undefined },
        ];
        const result = subject.mapTopazResponseToViewModel(mockDiscoveryItemResponse);
        expect(result.pricePerUnit).toEqual('100');
      });

      it('should set "pricePerUnit" based on the trade service UOM if accubid UOM is smaller', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        mockDiscoveryItemResponse.contributors = [
          { provider: 'accubid', version: '', data: <any>{ accubidLabor: 5, uom: 'E' }, files: undefined },
          { provider: 'traser', version: '', data: <any>{ column3Price: 11.11, uom: 'C' }, files: undefined },
        ];
        const result = subject.mapTopazResponseToViewModel(mockDiscoveryItemResponse);
        expect(result.pricePerUnit).toEqual('100');
      });
    });

    describe('Apply price/labor factors for variance in UOM values', () => {
      it('should apply a "labor" factor using the trade service UOM if accubid UOM is smaller', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        mockDiscoveryItemResponse.contributors = [
          { provider: 'accubid', version: '', data: <any>{ accubidLabor: 5, uom: 'E' }, files: undefined },
          { provider: 'traser', version: '', data: <any>{ column3Price: 11.11, uom: 'C' }, files: undefined },
        ];
        const result = subject.mapTopazResponseToViewModel(mockDiscoveryItemResponse);

        expect(result.trimbleLabor).toEqual(500);
      });

      it('should apply a "price" factor using the accubid UOM if trade service UOM is smaller', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        mockDiscoveryItemResponse.contributors = [
          { provider: 'accubid', version: '', data: <any>{ accubidLabor: 5, uom: 'C' }, files: undefined },
          { provider: 'traser', version: '', data: <any>{ column3Price: 5, uom: 'E' }, files: undefined },
        ];
        const result = subject.mapTopazResponseToViewModel(mockDiscoveryItemResponse);

        expect(result.usPrice).toEqual(500);
        expect(result.canPrice).toEqual(500);
        expect(result.netPrice).toEqual(500);
      });
    });

    describe('de-duplication of manufacturer names', () => {
      it('should remove a duplicated manufacturer name if formatted like "company - company"', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        const mockModified: DiscoveryItemResponse = { ...mockDiscoveryItemResponse };
        mockModified.product.manufacturerName = 'company - company';
        const result = subject.mapTopazResponseToViewModel(mockModified);
        expect(result.manufacturerName).toEqual('company');
      });

      it('should not remove anything from manufacturer name if formatted like "companyA - companyB"', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        const mockModified: DiscoveryItemResponse = { ...mockDiscoveryItemResponse };
        const expected = 'companyA - companyB';
        mockModified.product.manufacturerName = expected;
        const result = subject.mapTopazResponseToViewModel(mockModified);
        expect(result.manufacturerName).toEqual(expected);
      });

      it('should not remove anything from manufacturer name if there is no manufacturer name', () => {
        const subject = TestBed.inject(DiscoverySearchService);
        const mockModified: DiscoveryItemResponse = { ...mockDiscoveryItemResponse };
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

  describe('componentClassifications', () => {
    it('should send request to retreieve the component classifications using the specified filters', () => {
      const searchOptions = <DiscoverySearchFilter>{
        filters: [
          {
            property: 'ContinentCode',
            values: ['NA'],
          },
          {
            property: 'TradeDisciplines',
            values: ['electrical'],
          },
        ]
      };
      const config = TestBed.inject(DiscoveryDataAccessConfig);
      config.topazDiscoveryURI = 'https://discoveryURI';
      const subject = TestBed.inject(DiscoverySearchService);
      const emits = [];


      subject.componentClassifications('classification', searchOptions).subscribe((items) => emits.push(items));

      const httpTestingController = TestBed.inject(HttpTestingController);
      const expectedURL = `${config.topazDiscoveryURI}/discovery/v3/productClassifications?classifyBy=classification`;
      const testRequest = httpTestingController.expectOne(expectedURL);
      const expectedResult = <ClassificationsResponse>{};
      testRequest.flush(expectedResult);

      expect(emits[0]).toEqual(expectedResult);
      expect(testRequest.request.url).toEqual(expectedURL);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.body).toEqual(searchOptions);
    });
  })
});
