import { TestBed } from '@angular/core/testing';
import { NxModule } from '@nrwl/nx';
import { StoreModule } from '@ngrx/store';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { LuckinsSearchService } from './luckins-search.service';
import { LogsFacade } from '@hcworkspace/logger';
import { GridColumn, LuckinsSearchResultsViewModel, LuckinsDataFilter } from '@hcworkspace/content-data';
import { LuckinsConfig } from '../config/luckins.config';
import { take } from 'rxjs/operators';

const config: LuckinsConfig = <any>{};

describe('LuckinsSearchService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), HttpClientTestingModule],
      providers: [LuckinsSearchService, { provide: LuckinsConfig, useFactory: () => config }, { provide: LogsFacade }]
    })
  );

  it('should be created', () => {
    const service: LuckinsSearchService = TestBed.get(LuckinsSearchService);
    expect(service).toBeTruthy();
  });

  it('should getColumns() that are specific for UK content ', () => {
    const service: LuckinsSearchService = TestBed.get(LuckinsSearchService);

    const result = service.getColumns();
    expect(result).toBeTruthy();

    let columns: GridColumn[] = [];
    result.pipe(take(1)).subscribe(c => (columns = c));

    expect(columns).toBeDefined;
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

  describe('getItemDetails()', () => {
    it('should return an observable that emits the result.', () => {
      const service: LuckinsSearchService = TestBed.get(LuckinsSearchService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      config.luckinsURI = 'https://dev-luckinsserviceTest';
      const id = '1234';

      const items = [];
      service.getItemDetails(id).subscribe(result => {
        items.push(result);
      });

      const toReturnFittingVM = <any>{
        basicDetails: <any>{
          brandName: ' brandName'
        },
        tSIItemCode: 'tsiCode'
      };

      const testRequest = httpTestingController.expectOne(config.luckinsURI + '/luckins/itemdetail/' + id);
      testRequest.flush(toReturnFittingVM);

      expect(items.length).toEqual(1);
      expect(items[0]).toEqual(toReturnFittingVM);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.luckinsURI + '/luckins/itemdetail/' + id);
    });

    it('should call httpClient get with correct URL.', () => {
      const service: LuckinsSearchService = TestBed.get(LuckinsSearchService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      config.luckinsURI = 'https://dev-luckinsserviceTest';

      const id = '1234';

      service.getItemDetails(id).subscribe();

      const testRequest = httpTestingController.expectOne(config.luckinsURI + '/luckins/itemdetail/' + id);
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.luckinsURI + '/luckins/itemdetail/' + id);
    });
  });

  describe('getContentData()', () => {
    it('should call getContentData() and httpClient post with correct URL.', () => {
      const service: LuckinsSearchService = TestBed.get(LuckinsSearchService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      config.luckinsURI = 'https://dev-luckinsserviceTest';

      const result = service.getContentData((<any>{}) as LuckinsDataFilter);
      expect(result).toBeTruthy();

      result.subscribe();

      const testRequest = httpTestingController.expectOne(config.luckinsURI + '/luckins');
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.luckinsURI + '/luckins');
    });

    it('should return an observable that emits the result.', () => {
      const service: LuckinsSearchService = TestBed.get(LuckinsSearchService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      config.luckinsURI = 'https://dev-luckinsserviceTest';

      let data: LuckinsSearchResultsViewModel[];
      service.getContentData(<any>{ searchWords: 'keywordSearch' }).subscribe(result => (data = result));

      const testRequest = httpTestingController.expectOne(config.luckinsURI + '/luckins');

      testRequest.flush(<any>[
        {
          tsiItemCode: '1234',
          catalogueNumber: '12catalogueNumber',
          description: 'itemDescription'
        }
      ]);

      expect(data[0]).toEqual(<any>{
        tsiItemCode: '1234',
        catalogueNumber: '123catalogueNumber',
        description: 'itemDescription'
      });
    });
  });
});
