import { TestBed } from '@angular/core/testing';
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

  it('should emit the wbs reference data when successfully fetched from API endpoint', () => {
    const config: WbsConfig = TestBed.inject(WbsConfig);
    config.dataReferenceURI = 'http://wbsConfig.service';

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: WbsService = TestBed.inject(WbsService);

    const wbsReferenceDataResponse: WbsReferenceData[] = [
      {
        forestId: 'testForestId',
        id: 'testId',
        industry: DiscriminatorIndustry.Electrical,
        region: 'US',
        treeId: 'testTreeId',
        treeName: 'testTreeName'
      }
    ];

    subject.loadReferenceData().subscribe(response => {
      expect(response).toBeDefined();
      expect(response).toEqual(wbsReferenceDataResponse);
    });

    const req = httpTestingController.expectOne('http://wbsConfig.service/referencedata');
    expect(req.request.method).toEqual('GET');
  });
});
