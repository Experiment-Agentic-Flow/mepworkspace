import { TakeoffConfig } from './../config/takeoff.config';
import { TestBed, inject } from '@angular/core/testing';
import { TakeoffService } from './takeoff.service';
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { UniqueTakeoffs } from '@hcworkspace/hcui/legacy/takeoff/model';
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
