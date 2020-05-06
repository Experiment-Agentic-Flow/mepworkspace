import { TestBed, inject } from '@angular/core/testing';

import { TakeoffService } from './takeoff.service';
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';

import { of } from 'rxjs';
import { Store } from '@ngrx/store';
import { PersistConfigService } from '../../../../persist/src/lib/config/services/persist-config.service';
import { LogsFacade } from '@hcworkspace/logger';
import { LicenseFacade } from '../../../../persist/src/lib/+state/license/license.facade';


describe('TakeoffService', () => {

  let takeoffService: TakeoffService;
  let httpMock: HttpTestingController;
  let licenseFacadeStub: LicenseFacade;
  const envStub = <any>{
  };

  licenseFacadeStub = <any> {
    isUkLicenseFlag$: of(false),
    isEUContent$: of(false)
  };

  beforeEach(() => {
    const logsFacade: LogsFacade = <any> {
      get allLogs$() {return;},
      loadUserLogs() {},
      saveLog(op, msg) {}
    }

    TestBed.configureTestingModule({
      imports:[HttpClientTestingModule],
      providers: [
        TakeoffService,
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
        { provide: LogsFacade, useFactory: () => logsFacade},
        { provide: PersistConfigService, useValue: {envStub} },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub }
      ]
    });
    takeoffService = TestBed.get(TakeoffService);
    httpMock = TestBed.get(HttpTestingController);
  });

  it('should be created', inject([TakeoffService], (service: TakeoffService) => {
    expect(service).toBeTruthy();
  }));

  it('should create a new run takeoff object', inject([TakeoffService], (service: TakeoffService) => {
   const newRun = takeoffService.createNewRun("DrawingId1", "EstimateId", null);
   expect(newRun).toBeTruthy();
  }));

  it('should set unitPrice null when a new takeoff object is created for UK/CH users', inject([TakeoffService], (service: TakeoffService) => {
    const licenseFacade = TestBed.get(LicenseFacade);
    licenseFacade.isEUContent$ = of(true);
    takeoffService = new TakeoffService(envStub, null,licenseFacade);

    const newRun = takeoffService.createNewRun("DrawingId1", "EstimateId", <any> {});

    expect(newRun).toBeDefined();
    expect(newRun.secondaryPayload).toBeDefined();
    expect(newRun.secondaryPayload.unitPrice).toBeNull();
   }))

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
