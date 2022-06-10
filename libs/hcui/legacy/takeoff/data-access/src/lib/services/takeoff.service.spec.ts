import { TakeoffConfig } from './../config/takeoff.config';
import { TestBed, inject } from '@angular/core/testing';
import { TakeoffService } from './takeoff.service';
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { UniqueTakeoffs } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '../application-services/state.service';

describe('TakeoffService', () => {
  let httpMock: HttpTestingController;
  const stateServiceStub: StateService = <any>{
    isUkLicenseFlag$: of(false),
    isEUContent$: of(false),
  };
  const config: TakeoffConfig = <any>{};

  beforeEach(() => {
    const logsFacade: LogsFacade = <any>{
      get allLogs$() {
        return;
      },
      loadUserLogs() {},
      saveLog(op, msg) {},
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        TakeoffService,
        { provide: LogsFacade, useFactory: () => logsFacade },
        { provide: TakeoffConfig, useFactory: () => config },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('should be created', inject([TakeoffService], (service: TakeoffService) => {
    expect(service).toBeTruthy();
  }));

  it('should create a new run takeoff object', inject([TakeoffService], (service: TakeoffService) => {
    const takeoffService = TestBed.inject(TakeoffService);
    const newRun = takeoffService.createNewRun('DrawingId1', 'EstimateId', null);
    expect(newRun).toBeTruthy();
  }));

  it('should set unitPrice null when a new takeoff object is created for UK/CH users', inject(
    [TakeoffService],
    (service: TakeoffService) => {
      const stateService = TestBed.inject(StateService);
      stateService.isEUContent$ = of(true);
      const takeoffService = new TakeoffService(config, null, stateService);

      const newRun = takeoffService.createNewRun('DrawingId1', 'EstimateId', <any>{});

      expect(newRun).toBeDefined();
      expect(newRun.secondaryPayload).toBeDefined();
      expect(newRun.secondaryPayload.unitPrice).toBeNull();
    }
  ));

  describe('getAllUniqueTakeoffs()', () => {
    it('should return an observable that emits the result with takeoffURI_V2', () => {
      const httpMockController: HttpTestingController = TestBed.inject(HttpTestingController);
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isEUContent$ = of(true);

      config.takeoffV2_URI = 'https://dev-takeoffTestV2';
      const takeoffService = TestBed.inject(TakeoffService);

      const estimateId = '1234';

      const takeoffList = [];
      takeoffService.getUniqueTakeoffForUkEstimate(estimateId).subscribe((result) => {
        takeoffList.push(result);
      });

      const modelToReturn = <UniqueTakeoffs>{
        fittingEntryId: '2233',
        unitLabor: 0,
        unitPrice: 2,
      };

      const testRequest = httpMockController.expectOne(
        config.takeoffV2_URI + '/takeoff/getuniquetakeoff/' + estimateId
      );
      testRequest.flush(modelToReturn);

      expect(takeoffList.length).toEqual(1);
      expect(takeoffList[0]).toEqual(modelToReturn);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.takeoffV2_URI + '/takeoff/getuniquetakeoff/' + estimateId);
    });

    it('should call httpClient get with correct URL.', () => {
      const httpMockController: HttpTestingController = TestBed.inject(HttpTestingController);
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isEUContent$ = of(true);

      config.takeoffV2_URI = 'https://dev-takeoffTestV2';

      const takeoffService = TestBed.inject(TakeoffService);

      const estimateId = '1234';

      takeoffService.getUniqueTakeoffForUkEstimate(estimateId).subscribe();

      const testRequest = httpMockController.expectOne(
        config.takeoffV2_URI + '/takeoff/getuniquetakeoff/' + estimateId
      );
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.takeoffV2_URI + '/takeoff/getuniquetakeoff/' + estimateId);
    });
  });

  // it('should return error if get takeoff request failed', (done) => {
  //   takeoffService.getAllTakeoffByDrawingId("DRAWINGID")
  //     .subscribe((res: any) => {
  //       expect(res.failure.error.type).toBe('ERROR_LOADING_TAKEOFF');
  //       done();
  //     });

  //   let projectRequest = httpMock.expectOne(env.takeoffURI + 'DRAWINGID');
  //   projectRequest.error(new ErrorEvent('ERROR_LOADING_TAKEOFF'));

  //   httpMock.verify();
  // });
});
