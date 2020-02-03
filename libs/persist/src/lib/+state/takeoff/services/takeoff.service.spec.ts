import { TestBed, inject } from '@angular/core/testing';

import { TakeoffService } from './takeoff.service';
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';

import { of } from 'rxjs';
import { Store } from '@ngrx/store';
import { PersistConfigService } from '../../../config/services/persist-config.service';
import { LogsFacade } from '@hcworkspace/logger';


describe('TakeoffService', () => {

  let takeoffService: TakeoffService;
  let httpMock: HttpTestingController;
 //let env = takeoffConfig;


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
        {provide: PersistConfigService, useValue: {}}
      ]
    });
    takeoffService = TestBed.get(TakeoffService);
   // env = takeoffService.env;
    httpMock = TestBed.get(HttpTestingController);
  });

  it('should be created', inject([TakeoffService], (service: TakeoffService) => {
    expect(service).toBeTruthy();
  }));

  it('should create a new run takeoff object', inject([TakeoffService], (service: TakeoffService) => {
   let newRun = takeoffService.createNewRun("DrawingId1", "EstimateId", null);
   expect(newRun).toBeTruthy();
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
