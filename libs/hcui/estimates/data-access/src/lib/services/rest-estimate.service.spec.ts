import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { TestBed, inject } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RestEstimateService } from './rest-estimate.service';
import { cold } from 'jasmine-marbles';
import { httpStreamMocker } from './http-stream-mocker';
import { LogsFacade } from '@hcworkspace/logger';
import { of, EMPTY } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/persist';
import { EstimatesConfig } from '../config/estimatesConfig';
import { using } from 'jasmine-test-cases';
import { Industry, Region } from '@hcworkspace/data-models/estimate-models';

describe('RestEstimateService', () => {
  let httpTestingController: HttpTestingController;
  const config: EstimatesConfig = <any>{};

  beforeEach(() => {
    const logsFacade: LogsFacade = <any>{
      get allLogs$() { return; },
      loadUserLogs() { },
      saveLog(op, msg) { }
    }

    const licenseFacadeStub = <any>{
      featureScheduleItems$: EMPTY,
      isUkLicenseFlag$: of(),
      isEUContent$: of(),
      get featureFlagData$() {
        return EMPTY;
      }
    }

    const applicationSettingsFacadeStub = <any>{
      get region$() {
        return EMPTY;
      },
      get industry$() {
        return EMPTY;
      }
    };

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule
      ],
      providers: [
        RestEstimateService,
        { provide: LogsFacade, useFactory: () => logsFacade },
        { provide: EstimatesConfig, useFactory: () => config },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacadeStub }
      ]
    });

    httpTestingController = TestBed.get(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should be created', inject([RestEstimateService], (service: RestEstimateService) => {
    expect(service).toBeTruthy();
  }));

  describe('getEstimate', () => {
    it('should make return the specified estimate from the server', () => {
      config.estimateURI = 'http://service/estimates/estimate';

      const httpTestController: HttpTestingController = TestBed.get(HttpTestingController);
      const subject = TestBed.get(RestEstimateService);

      const emissions = []
      subject.getEstimate('estimate-id').subscribe(e => emissions.push(e));

      const req = httpTestController.expectOne({
        url: 'http://service/estimates/estimate/estimate-id',
        method: 'GET'
      });

      req.flush({ id: 'estimate-id' });

      expect(emissions[0]).toEqual({ id: 'estimate-id' });
    });
  });

  describe('createEstimate', () => {
    it('should pass "copyJobItems=false" in the URI when featureScheduleItems is enabled', () => {
      config.estimateURI = 'http://service/estimates/estimate';

      const httpTestController: HttpTestingController = TestBed.get(HttpTestingController);
      const subject = TestBed.get(RestEstimateService);

      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);
      licenseFacade.featureScheduleItems$ = of(true);

      const emissions = []
      subject.createEstimate('estimate-id').subscribe(e => emissions.push(e));

      const req = httpTestController.expectOne({
        url: 'http://service/estimates/estimate?copyJobItems=false',
        method: 'POST'
      });
      req.flush({ id: 'estimate-id' });

      expect(emissions[0]).toEqual({ id: 'estimate-id' });
    });

    it('should pass "copyJobItems=true" in the URI when featureScheduleItems is not enabled', () => {
      config.estimateURI = 'http://service/estimates/estimate';

      const httpTestController: HttpTestingController = TestBed.get(HttpTestingController);
      const subject = TestBed.get(RestEstimateService);

      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);
      licenseFacade.featureScheduleItems$ = of(false);

      const emissions = []
      subject.createEstimate('estimate-id').subscribe(e => emissions.push(e));

      const req = httpTestController.expectOne({
        url: 'http://service/estimates/estimate?copyJobItems=true',
        method: 'POST'
      });
      req.flush({ id: 'estimate-id' });

      expect(emissions[0]).toEqual({ id: 'estimate-id' });
    });
  });

  describe('getFirstDrawingForEstimate', () => {
    it('should make get request to the correct endpoint', inject([RestEstimateService], (service: RestEstimateService) => {
      config.drawingsURI = 'http://www.drawings.com';

      service.getFirstDrawingForEstimate('estimate-id').subscribe();

      httpTestingController.expectOne({
        url: 'http://www.drawings.com/drawing/list/estimate-id/1',
        method: 'GET'
      });
    }));

    it('should return an observable that emits first element of array returned', inject([RestEstimateService], (service: RestEstimateService) => {
      config.drawingsURI = 'http://www.drawings.com';

      const test$ = httpStreamMocker(
        httpTestingController,
        service.getFirstDrawingForEstimate('estimate-id'),
        '---a|',
        { a: { url: 'http://www.drawings.com/drawing/list/estimate-id/1', method: 'GET', value: [{ id: 'first-drawing-id' }] } }
      );

      expect(test$).toBeObservable(cold('---a|', { a: { id: 'first-drawing-id' } }));
    }));

    it('should return an observable that emits object with estimateId and thumbnailPath == null if returned array is empty', inject([RestEstimateService], (service: RestEstimateService) => {
      config.drawingsURI = 'http://www.drawings.com';

      const test$ = httpStreamMocker(
        httpTestingController,
        service.getFirstDrawingForEstimate('estimate-id'),
        '---a|',
        { a: { url: 'http://www.drawings.com/drawing/list/estimate-id/1', method: 'GET', value: [] } }
      );

      expect(test$).toBeObservable(cold('---a|', { a: { estimateId: 'estimate-id', thumbnailPath: null, rotation: null } }));
    }));
  });

  describe('transferEstimateToContractManagement()', () => {
    it('should call transferEstimateToContractManagement() and httpClient post with correct URL.', () => {
      const service: RestEstimateService = TestBed.get(RestEstimateService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const estimateId: string = 'estimateId';

      config.contractManagementURI = 'https://contractManagement';

      const result = service.transferEstimateToContractManagement(estimateId);
      expect(result).toBeTruthy();

      result.subscribe();

      const testRequest = httpTestingController.expectOne(config.contractManagementURI + '/honeycomb/estimates/' + estimateId, null);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.contractManagementURI + '/honeycomb/estimates/' + estimateId, null);
    });

    it('should return an observable that emits the result.', () => {
      const service: RestEstimateService = TestBed.get(RestEstimateService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const estimateId: string = 'estimateId';

      config.contractManagementURI = 'https://contractManagement';

      let transferStatus: boolean;

      service.transferEstimateToContractManagement(estimateId).subscribe(result => transferStatus = result);

      const testRequest = httpTestingController.expectOne(config.contractManagementURI + '/honeycomb/estimates/' + estimateId, null);

      const expected = <any>{ status: true };

      testRequest.flush(expected);
      expect(transferStatus).toEqual(expected);
    });
  });

  describe('checkHideSystems()', () => {
    using
    .cases(
      ['UK', 'Mechanical', true, true],
      ['CH', 'Mechanical', true, true],
      ['CA', 'Electrical', true, true],
      ['US', 'Electrical', true, true],
      ['UK', 'Electrical', false, false],
      ['CH', 'Electrical', false, false],
      ['US', 'Mechanical', true, false],
      ['CA', 'Mechanical', true, false]
    )
    .it(
      'checkHideSystems() should return the result based on provided region, industry and TruEst_Hide_Systems flag',
      (region: Region, industry: Industry, hideSystems: boolean, result: boolean) => {
        const service: RestEstimateService = TestBed.inject(RestEstimateService);
        const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
        spyOnProperty(licenseFacade, 'featureFlagData$').and.returnValue(of({ TruEst_Hide_Systems: hideSystems }));

        const applicationSettingsFacade: ApplicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
        spyOnProperty(applicationSettingsFacade, 'region$').and.returnValue(of(region));
        spyOnProperty(applicationSettingsFacade, 'industry$').and.returnValue(of(industry));

        const emits = [];
        service.checkHideSystems().subscribe((res: boolean) => emits.push(res));

        expect(emits[0]).toEqual(result);
      }
    );
  });
});
