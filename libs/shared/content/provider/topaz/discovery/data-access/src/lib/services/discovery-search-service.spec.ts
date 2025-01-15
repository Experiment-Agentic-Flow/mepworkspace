import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ClassificationsResponse, SearchResponse } from '@hcworkspace/shared/content/provider/model';
import {
  DiscoveryItemResponse,
  DiscoveryResultFilterResponse,
  DiscoverySearchFilter,
} from '@hcworkspace/shared/content/provider/topaz/discovery/model';

import { DiscoverySearchService } from './discovery-search.service';
import { TOPAZ_DISCOVERY_URI } from '@hcworkspace/shared/content/provider/topaz/tokens';

describe('DiscoverySearchService', () => {
  let mockDiscoveryItemResponse: DiscoveryItemResponse;
  let mappedDiscoveryViewModel: any;

  beforeEach(() => {
    mockDiscoveryItemResponse = {
      componentId: 'foo1',
      componentName: 'big hammer',
      references: { upcCode: '', catalogNumber: 'abc1', internalSources: ['BuildingData'] },
      attributes: {
        material: 'spam spam bacon eggs',
        color: 'color-1',
        finish: 'finish-1',
        measureType: 'spam spam bacon eggs and spam',
        units: '',
      },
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
        installationType: 'installation type',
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
      providers: [DiscoverySearchService, { provide: TOPAZ_DISCOVERY_URI, useFactory: () => 'http://topaz.discovery.uri' }],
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
      const topazDiscoveryURI = TestBed.inject(TOPAZ_DISCOVERY_URI);
      const subject = TestBed.inject(DiscoverySearchService);
      const emits = [];
      subject.search(1, 60, searchOptions).subscribe((items) => emits.push(items));

      const httpTestingController = TestBed.inject(HttpTestingController);
      const expectedURL = `${topazDiscoveryURI}/v3/componentSearches?pageNumber=1&pageSize=60`;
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
      const topazDiscoveryURI = TestBed.inject(TOPAZ_DISCOVERY_URI);
      const subject = TestBed.inject(DiscoverySearchService);
      const emits = [];
      subject.search(1, 105, searchOptions).subscribe((items) => emits.push(items));

      const httpTestingController = TestBed.inject(HttpTestingController);
      const expectedURL = `${topazDiscoveryURI}/v3/componentSearches?pageNumber=1&pageSize=100`;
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
      const topazDiscoveryURI = TestBed.inject(TOPAZ_DISCOVERY_URI);
      const subject = TestBed.inject(DiscoverySearchService);
      const emits = [];
      const searchOptions = {
        filters: [{ property: 'itemType', values: ['cable'] }],
        search: { mode: 'end', text: 'steel' },
      };
      subject.getResultFilters(['itemType'], searchOptions).subscribe((details) => emits.push(details));

      const httpTestingController = TestBed.inject(HttpTestingController);
      const expectedURL = `${topazDiscoveryURI}/v3/componentFilters?fields=${['itemType']}`;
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
      const topazDiscoveryURI = TestBed.inject(TOPAZ_DISCOVERY_URI);
      const subject = TestBed.inject(DiscoverySearchService);
      const emits = [];
      subject.getItemDetails('1').subscribe((details) => emits.push(details));

      const httpTestingController = TestBed.inject(HttpTestingController);
      const expectedURL = `${topazDiscoveryURI}/v3/Components/1`;
      const testRequest = httpTestingController.expectOne(expectedURL);
      const expectedResult = <DiscoveryItemResponse>{};
      testRequest.flush(expectedResult);

      expect(emits[0]).toEqual(expectedResult);
      expect(testRequest.request.url).toEqual(expectedURL);
      expect(testRequest.request.method).toEqual('GET');
    });
  });

  describe('getMultipleItemsDetails()', () => {
    it('should send a POST request to the component endpoint and return a list of DiscoveryItemResponse items', () => {
      const topazDiscoveryURI = TestBed.inject(TOPAZ_DISCOVERY_URI);
      const subject = TestBed.inject(DiscoverySearchService);

      const itemIds = ['abc', '123'];
      const emits = [];
      subject.getMultipleItemsDetails(itemIds).subscribe((items) => emits.push(items));

      const httpTestingController = TestBed.inject(HttpTestingController);
      const expectedURL = `${topazDiscoveryURI}/v3/Components`;
      const testRequest = httpTestingController.expectOne(expectedURL);
      const expectedResult = [];
      testRequest.flush({ items: expectedResult });

      expect(emits[0]).toEqual(expectedResult);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(expectedURL);
      expect(testRequest.request.body).toEqual({ ComponentIds: itemIds });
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

    it('should return the value if the input value is not "NULL"', () => {
      const subject = TestBed.inject(DiscoverySearchService);

      const expectedSize = 'specific size';
      const result = subject.determineSize(expectedSize);
      expect(result).toEqual(expectedSize);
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
    it('should send request to retreieve the component classifications using the specified filters and page size', () => {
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
      };
      const topazDiscoveryURI = TestBed.inject(TOPAZ_DISCOVERY_URI);
      const subject = TestBed.inject(DiscoverySearchService);
      const emits = [];

      subject.componentClassifications('classification', 1000, searchOptions).subscribe((items) => emits.push(items));

      const httpTestingController = TestBed.inject(HttpTestingController);
      const expectedURL = `${topazDiscoveryURI}/v3/productClassifications?classifyBy=classification&pageSize=1000`;
      const testRequest = httpTestingController.expectOne(expectedURL);
      const expectedResult = <ClassificationsResponse>{};
      testRequest.flush(expectedResult);

      expect(emits[0]).toEqual(expectedResult);
      expect(testRequest.request.url).toEqual(expectedURL);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.body).toEqual(searchOptions);
    });
  });

  describe('escapeSpecialCharacters()', () => {
    it('should return a string where special character " is replaced by \\\"', () => {
      const subject = TestBed.inject(DiscoverySearchService);
      let searchOptions = <DiscoverySearchFilter>{
        filters: [
          {
            property: 'filter1',
            values: ['4" Octagon Steel Plaster Ring', '4" x 4" Steel Plaster Ring'],
          },
          {
            property: 'filter2',
            values: ['4" x 4" Steel Plaster Ring'],
          },
        ],
      };

      let expectedSearchOptions = <DiscoverySearchFilter>{
        filters: [
          {
            property: 'filter1',
            values: ['4\\\" Octagon Steel Plaster Ring', '4\\\" x 4\\\" Steel Plaster Ring'],
          },
          {
            property: 'filter2',
            values: ['4\\\" x 4\\\" Steel Plaster Ring'],
          },
        ],
      };
      subject.escapeSpecialCharacters(searchOptions);
      expect(searchOptions).toEqual(expectedSearchOptions);
    });

    it('should not change anything if filters are not defined', () => {
      const subject = TestBed.inject(DiscoverySearchService);
      let searchOptions = <DiscoverySearchFilter>{};

      subject.escapeSpecialCharacters(searchOptions);
      expect(searchOptions).toBeEmpty();
    });
  });
});
