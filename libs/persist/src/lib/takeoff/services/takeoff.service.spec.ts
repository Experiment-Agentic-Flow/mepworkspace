import { TestBed, inject } from '@angular/core/testing';

import { TakeoffService } from './takeoff.service';
import { TakeoffConfigService } from '../../../../../takeoff/src/lib/config/takeoff-config.service';
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';


describe('TakeoffService', () => {

  let takeoffService: TakeoffService;
  let httpMock: HttpTestingController;
 //let env = takeoffConfig;


  beforeEach(() => {
    TestBed.configureTestingModule({
      imports:[HttpClientTestingModule],
      providers: [
        TakeoffService,
        {provide: TakeoffConfigService, useValue: {}}
      ]
    });
    takeoffService = TestBed.get(TakeoffService);
   // env = takeoffService.env;
    httpMock = TestBed.get(HttpTestingController);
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
