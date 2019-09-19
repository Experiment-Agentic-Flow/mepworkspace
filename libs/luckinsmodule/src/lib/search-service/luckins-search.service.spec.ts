import { TestBed } from '@angular/core/testing';
import { NxModule } from '@nrwl/nx';
import { StoreModule } from '@ngrx/store';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { LuckinsSearchService } from './luckins-search.service';
import { LogsFacade } from '@hcworkspace/logger';
import { FittingDataFilter, GridColumn, LuckinsFittingViewModel } from '@hcworkspace/content-data';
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

  it('should getContentData()', () => {
    const service: LuckinsSearchService = TestBed.get(LuckinsSearchService);
    const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

    config.luckinsURI = 'https://dev-serviceSTest/luckins/test';

    const dataFilter: FittingDataFilter = {
      manufacturerID: 888,
      productDisciplineID: 3,
      recordCount: 100,
      unitsOriginID: 8,
      searchWords: 'test',
      startRecordIndex: 0
    };

    const result = service.getContentData(dataFilter);
    expect(result).toBeTruthy();

    result.subscribe();

    const testRequest = httpTestingController.expectOne(config.luckinsURI + '/consumer');
    expect(testRequest.request.method).toEqual('POST');
    expect(testRequest.request.url).toEqual(config.luckinsURI + '/consumer');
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

  it('should getItemDetails', () => {
    const service: LuckinsSearchService = TestBed.get(LuckinsSearchService);
    const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

    config.luckinsURI = 'https://dev-serviceSTest/luckins/test';

    const id = '1234';

    const itemDetailsResult = service.getItemDetails(id);
    expect(itemDetailsResult).toBeTruthy();

    let item: LuckinsFittingViewModel;
    itemDetailsResult.subscribe(result => {
      item = result;
    });

    const testRequest = httpTestingController.expectOne(config.luckinsURI + '/consumer/itemdetail/' + id);

    const toReturnFittingVM = <any>{
      basicDetails: <any>{
        brandName: ' brandName'
      },
      tSIItemCode: 'tsiCode'
    };

    testRequest.flush(toReturnFittingVM);
    expect(item).toEqual(toReturnFittingVM);

    expect(testRequest.request.method).toEqual('GET');
    expect(testRequest.request.url).toEqual(config.luckinsURI + '/consumer/itemdetail/' + id);
  });
});
