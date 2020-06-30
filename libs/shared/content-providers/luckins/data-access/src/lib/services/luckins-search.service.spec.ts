import { TestBed } from '@angular/core/testing';
import { take } from 'rxjs/operators';
import { LuckinsSearchResultsViewModel } from '../models/luckins-search-view.model';
import { LuckinsDataAccessConfig } from '../config/luckins-data-access.config';
import { LogsFacade, LoggerConfig } from '@hcworkspace/logger';
import { LuckinsHttpClientService } from '../http-client/luckins-http-client.service';
import { of } from 'rxjs';
import { LuckinsSearchService } from './luckins-search.service';


const loggerConfig: LoggerConfig = <any>{};
const logsFacade: LogsFacade = <any>{
  saveLog() { }
};

describe('LuckinsSearchService', () => {
  beforeEach(() => {
    const luckinsHttpClient = { };
    const config: LuckinsDataAccessConfig = <any>{};

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        LuckinsSearchService,
        { provide: LuckinsDataAccessConfig, useFactory: () => config },
        { provide: LuckinsHttpClientService, useFactory: () => luckinsHttpClient },
        { provide: LoggerConfig, useFactory: () => loggerConfig },
        { provide: LogsFacade, useFactory: () => logsFacade },
      ]
    })
  });

  it('should be created', () => {
    const subject = TestBed.get(LuckinsSearchService) as LuckinsSearchService;
    expect(subject).toBeTruthy();
  });

  // Remove once the old content search is retired.
  it('should provide columns to be displayed when searching luckins', () => {
    const subject = TestBed.get(LuckinsSearchService) as LuckinsSearchService;

    const result = subject.getColumns();
    expect(result).toBeTruthy();

    let columns: { dataField: string, caption: string }[] = [];
    result.pipe(take(1)).subscribe(c => (columns = c));

    expect(columns).toBeDefined();
    expect(columns.length).toEqual(6);

    expect(columns[0].dataField).toEqual('catalogueNumber');
    expect(columns[0].caption).toEqual('Catalogue Number');

    expect(columns[1].dataField).toEqual('description');
    expect(columns[1].caption).toEqual('Description');

    expect(columns[2].dataField).toEqual('size');
    expect(columns[2].caption).toEqual('Size');

    expect(columns[3].dataField).toEqual('finish');
    expect(columns[3].caption).toEqual('Finish');

    expect(columns[4].dataField).toEqual('price');
    expect(columns[4].caption).toEqual('Price');

    expect(columns[5].dataField).toEqual('per');
    expect(columns[5].caption).toEqual('Per');
  });

  describe('search', () => {
    it('should search the Luckins API for items matching the provided search term', () => {
      const config = TestBed.get(LuckinsDataAccessConfig) as LuckinsDataAccessConfig;
      config.luckinsURI = 'https://dev-luckinsserviceTest';
      const luckinsHttpMock = TestBed.get(LuckinsHttpClientService) as LuckinsHttpClientService
      luckinsHttpMock.post = jasmine.createSpy('post').withArgs(config.luckinsURI + '/luckins', { searchWords: 'search-term' }).and.returnValue(of(<any>
        [
          {
            tsiItemCode: '1234',
            catalogueNumber: 'catalog-number',
            description: 'item-description'
          }
        ])
      );
      const subject = TestBed.get(LuckinsSearchService) as LuckinsSearchService;
      
      // Act
      let searchData: LuckinsSearchResultsViewModel[];
      subject.search(<any>{ searchWords: 'search-term' }).subscribe(result => (searchData = result));

      // Assert
      expect(searchData).toEqual(<any>[{
        tsiItemCode: '1234',
        catalogueNumber: 'catalog-number',
        description: 'item-description'
      }]);
    });

    it('should search the Luckins API for items matching the provided search term', () => {
      const config = TestBed.get(LuckinsDataAccessConfig) as LuckinsDataAccessConfig;
      config.luckinsURI = 'https://dev-luckinsserviceTest';
      const luckinsHttpMock = TestBed.get(LuckinsHttpClientService) as LuckinsHttpClientService
      luckinsHttpMock.post = jasmine.createSpy('post').withArgs(config.luckinsURI + '/luckins', { searchWords: 'search-term' }).and.returnValue(of(<any>
        [
          {
            tsiItemCode: '1234',
            catalogueNumber: 'catalog-number',
            description: 'item-description'
          }
        ])
      );
      const subject = TestBed.get(LuckinsSearchService) as LuckinsSearchService;
      
      // Act
      let searchData: LuckinsSearchResultsViewModel[];
      subject.search(<any>{ searchWords: 'search-term' }).subscribe(result => (searchData = result));

      // Assert
      expect(searchData).toEqual(<any>[{
        tsiItemCode: '1234',
        catalogueNumber: 'catalog-number',
        description: 'item-description'
      }]);
    });
  });

  describe('lookupItems', () => {
    it('should search the Luckins API for items that match the provided lookup details', () => {
      const config = TestBed.get(LuckinsDataAccessConfig) as LuckinsDataAccessConfig;
      config.luckinsURI = 'https://dev-luckinsserviceTest';
      
      const lookupItems = <any>[{ tsiItemCode: '123', catalogueNumber: 'catalog-number', }]
      const luckinsHttpMock = TestBed.get(LuckinsHttpClientService) as LuckinsHttpClientService
      luckinsHttpMock.post = jasmine.createSpy('post').withArgs(config.luckinsURI + '/luckins/moreResults', lookupItems).and.returnValue(of(
        [
          {
            tsiItemCode: '1234',
            catalogueNumber: 'catalog-number',
            description: 'item-description'
          }
        ])
      );
      const subject = TestBed.get(LuckinsSearchService) as LuckinsSearchService;

      // Act
      let searchResults: any;
      subject.lookupItems(lookupItems).subscribe(result => (searchResults = result));

      // Assert
      expect(searchResults).toEqual([
        {
          tsiItemCode: '1234',
          catalogueNumber: 'catalog-number',
          description: 'item-description'
        }
      ]);
    });
  });

  describe('getItemDetails', () => {
    it('should return additional details from the Luckins API for the specified item id', () => {
      const config = TestBed.get(LuckinsDataAccessConfig) as LuckinsDataAccessConfig;
      config.luckinsURI = 'https://dev-luckinsserviceTest';
      const luckinsHttpMock = TestBed.get(LuckinsHttpClientService) as LuckinsHttpClientService
      luckinsHttpMock.get = jasmine.createSpy('get').withArgs(config.luckinsURI + '/luckins/itemdetail/' + '1234').and.returnValue(of(
        {
          basicDetails: <any>{
            brandName: ' brand-name'
          },
          tSIItemCode: 'tsi-code'
        })
      );
      const subject = TestBed.get(LuckinsSearchService) as LuckinsSearchService;
      
      // Act
      let itemDetails;
      subject.getItemDetails('1234').subscribe(result => itemDetails = result);
      
      // Assert
      expect(itemDetails).toEqual(
        {
          basicDetails: <any>{
            brandName: ' brand-name'
          },
          tSIItemCode: 'tsi-code'
        }
      );
    });
  });

  describe('getItemPrice', () => {
    it('should return the pricing information from the Luckins API for the specified item Id', () => {
      const config = TestBed.get(LuckinsDataAccessConfig) as LuckinsDataAccessConfig;
      config.luckinsURI = 'https://dev-luckinsserviceTest';
      const luckinsHttpMock = TestBed.get(LuckinsHttpClientService) as LuckinsHttpClientService
      luckinsHttpMock.get = jasmine.createSpy('get').withArgs(config.luckinsURI + '/luckins/fetchDataPrice/' + '1234').and.returnValue(of(
        {
          tsiItemCode: '1234',
          price: '10.5',
          labor: '1.2',
          itemSize: '29mm'
        })
      );
      const subject = TestBed.get(LuckinsSearchService) as LuckinsSearchService;

      let priceResult: any;
      subject.getItemPrice('1234').subscribe(result => (priceResult = result));

      expect(priceResult).toEqual({
        tsiItemCode: '1234',
        price: '10.5',
        labor: '1.2',
        itemSize: '29mm'
      });
    });
  });
});
