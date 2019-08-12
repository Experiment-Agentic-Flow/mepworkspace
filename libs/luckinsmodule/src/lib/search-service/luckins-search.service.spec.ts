import { TestBed } from '@angular/core/testing';
import { NxModule } from '@nrwl/nx';
import { StoreModule } from '@ngrx/store';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { LuckinsSearchService } from './luckins-search.service';
import { LogsFacade } from '@hcworkspace/logger';
import { FittingDataFilter,  } from '@hcworkspace/content-data';
import { LuckinsConfig } from '../config/luckins.config';

const config: LuckinsConfig = <any>{};

describe('LuckinsSearchService', () => {

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), HttpClientTestingModule],
      providers: [
        LuckinsSearchService,
        { provide: LuckinsConfig, useFactory: () => config },
        { provide: LogsFacade }
      ]
    }));

  it('should be created', () => {
    const service: LuckinsSearchService = TestBed.get(LuckinsSearchService);
    expect(service).toBeTruthy();
  });

  it('should getContentData()', () => {
    const service: LuckinsSearchService = TestBed.get(LuckinsSearchService);
    const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

    config.luckinsURI = "https://dev-services.trimbleplatform.ninja/luckinsservice";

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
});
