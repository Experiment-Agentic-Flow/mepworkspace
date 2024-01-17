import { fakeAsync, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { WbsService } from './wbs.service';
import { WbsReferenceData } from '../models/wbsReferenceData';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { WBS_REFERENCE_DATA_BASE_URI } from '@hcworkspace/hcui/wbs/tokens';

describe('WbsService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [WbsService,
        { provide: WBS_REFERENCE_DATA_BASE_URI, useFactory: () => 'http://wbsConfig.service' } ]
    })
  );

  it('should be created', () => {
    const service: WbsService = TestBed.inject(WbsService);
    expect(service).toBeTruthy();
  });

  it('should emit the wbs reference data when successfully fetched from API endpoint', fakeAsync(() => {
    const wbsDataReferenceURI = 'http://wbsConfig.service';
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

    const req = httpTestingController.expectOne(wbsDataReferenceURI + '/referencedata');
    req.flush(wbsReferenceDataResponse);

    expect(wbsResponse[0]).toBeDefined();
    expect(wbsResponse[0]).toEqual(wbsReferenceDataResponse);
    expect(req.request.method).toEqual('GET');
  }));
});
