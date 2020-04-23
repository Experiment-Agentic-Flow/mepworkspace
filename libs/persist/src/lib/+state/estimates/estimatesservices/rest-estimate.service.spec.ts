import { TestBed, inject } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RestEstimateService } from './rest-estimate.service';
import { PersistConfigService } from '../../../config/services/persist-config.service';
import { cold } from 'jasmine-marbles';
import { httpStreamMocker } from './http-stream-mocker';
import { Store } from '@ngrx/store';
import { LogsFacade } from '@hcworkspace/logger';
import { of, EMPTY } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/persist';
import { PersistConfig, UniqueTakeoffs } from '@hcworkspace/data-models/estimate-models';

describe('RestEstimateService', () => {
  let httpTestingController: HttpTestingController;
  const config: PersistConfig = <any>{};

  beforeEach(() => {
    const logsFacade: LogsFacade = <any>{
      get allLogs$() { return; },
      loadUserLogs() { },
      saveLog(op, msg) { }
    }

    const licenseFacadeStub = <any>{
      featureScheduleItems$: EMPTY,
      isUkLicenseFlag$: of(),
      isEUContent$: of()
    }

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule
      ],
      providers: [
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => { }, pipe: () => { } }) },
        RestEstimateService,
        { provide: LogsFacade, useFactory: () => logsFacade },
        { provide: PersistConfigService, useFactory: () => config },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub }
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
      const configStub = TestBed.get(PersistConfigService);
      configStub.estimateURI = 'http://service/estimates/estimate';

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
      const configStub = TestBed.get(PersistConfigService);
      configStub.estimateURI = 'http://service/estimates/estimate';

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
      const configStub = TestBed.get(PersistConfigService);
      configStub.estimateURI = 'http://service/estimates/estimate';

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

  describe('getAllUniqueTakeoffs()', () => {
    it('should return an observable that emits the result with takeoffURI_V2', () => {
      config.useTakeoffV2 = true;
      const service: RestEstimateService = TestBed.get(RestEstimateService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);
      licenseFacade.isEUContent$ = of(true);

      config.takeoffV2_URI = 'https://dev-takeoffTestV2';
      const estimateId = '1234';

      const takeoffList = [];
      service.getUniqueTakeoffForUkEstimate(estimateId).subscribe(result => {
        takeoffList.push(result);
      });

      const modelToReturn = <UniqueTakeoffs>{
       fittingEntryId: '2233',
       unitLabor: 0,
       unitPrice: 2
      };

      const testRequest = httpTestingController.expectOne(config.takeoffV2_URI + '/takeoff/getuniquetakeoff/' + estimateId);
      testRequest.flush(modelToReturn);

      expect(takeoffList.length).toEqual(1);
      expect(takeoffList[0]).toEqual(modelToReturn);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.takeoffV2_URI + '/takeoff/getuniquetakeoff/' + estimateId);
    });

    it('should return an observable that emits the result with takeoffURI v1', () => {
      config.useTakeoffV2 = false;
      const service: RestEstimateService = TestBed.get(RestEstimateService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);
      licenseFacade.isEUContent$ = of(true);

      config.takeoffURI = 'https://dev-takeoffTest';
      const estimateId = '1234';

      const takeoffList = [];
      service.getUniqueTakeoffForUkEstimate(estimateId).subscribe(result => {
        takeoffList.push(result);
      });

      const modelToReturn = <UniqueTakeoffs>{
       fittingEntryId: '2233',
       unitLabor: 0,
       unitPrice: 2
      };

      const testRequest = httpTestingController.expectOne(config.takeoffURI + '/takeoff/getuniquetakeoff/' + estimateId);
      testRequest.flush(modelToReturn);

      expect(takeoffList.length).toEqual(1);
      expect(takeoffList[0]).toEqual(modelToReturn);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.takeoffURI + '/takeoff/getuniquetakeoff/' + estimateId);
    });

    it('should call httpClient get with correct URL.', () => {
      config.useTakeoffV2 = true;

      const service: RestEstimateService = TestBed.get(RestEstimateService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);
      licenseFacade.isEUContent$ = of(true);

      config.takeoffV2_URI = 'https://dev-takeoffTestV2';

      const estimateId = '1234';

      service.getUniqueTakeoffForUkEstimate(estimateId).subscribe();

      const testRequest = httpTestingController.expectOne(config.takeoffV2_URI + '/takeoff/getuniquetakeoff/' + estimateId);
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.takeoffV2_URI + '/takeoff/getuniquetakeoff/' + estimateId);
    });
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
});
