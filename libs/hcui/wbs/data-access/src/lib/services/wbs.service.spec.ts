import { fakeAsync, TestBed } from '@angular/core/testing';
import { WbsConfig } from '../config/wbsConfig';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { WbsService } from './wbs.service';
import { WbsReferenceData } from '../models/wbsReferenceData';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

describe('WbsService', () => {
  const wbsConfig: WbsConfig = <any>{
    wbsURI: 'https://wbs-test.uri.com/v1/',
    environmentType: 'test'
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [WbsService, { provide: WbsConfig, useFactory: () => wbsConfig }]
    })
  );

  it('should be created', () => {
    const service: WbsService = TestBed.inject(WbsService);
    expect(service).toBeTruthy();
  });

  it('should emit the wbs reference data when successfully fetched from API endpoint', fakeAsync(() => {
    const config: WbsConfig = TestBed.inject(WbsConfig);
    config.dataReferenceURI = 'http://wbsConfig.service';

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: WbsService = TestBed.inject(WbsService);

    const wbsReferenceDataResponse: WbsReferenceData[] = [
      <any>{
        forestId: 'testForestId',
        id: 'testId',
        industry: DiscriminatorIndustry.Electrical,
        region: 'US',
        treeId: 'testTreeId',
        treeName: 'testTreeName'
      }
    ];

    let wbsResponse = [];
    subject.loadReferenceData().subscribe(response => wbsResponse.push(response));

    const req = httpTestingController.expectOne('http://wbsConfig.service/referencedata');
    req.flush(wbsReferenceDataResponse);

    expect(wbsResponse[0]).toBeDefined();
    expect(wbsResponse[0]).toEqual(wbsReferenceDataResponse);
    expect(req.request.method).toEqual('GET');
  }));
});
