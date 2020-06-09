import { TestBed } from '@angular/core/testing';
import { CloseoutService } from './closeout.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CloseoutConfig } from '../config/closeoutConfig';

describe('CloseoutService', () => {

  beforeEach(() => TestBed.configureTestingModule({
    imports: [
      HttpClientTestingModule
    ],
    providers: [
      CloseoutService,
      { provide: CloseoutConfig, useValue: {} }
    ]
  }));

  it('should be created', () => {
    const service: CloseoutService = TestBed.get(CloseoutService);
    expect(service).toBeTruthy();
  });

  describe('get total labor', () => {
    it('should get total labor', () => {
      const configStub: CloseoutConfig = TestBed.get(CloseoutConfig);
      configStub.closeoutURI = "http://service/closeouts";
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const closeoutService = TestBed.get(CloseoutService);

      closeoutService.getTotalLabor('abc').subscribe();

      const req = httpTestingController.expectOne("http://service/closeouts/labor/completelabor/abc");
      expect(req.request.method).toEqual('GET');
    });

    it('should error on total labor', () => {
      const configStub: CloseoutConfig = TestBed.get(CloseoutConfig);
      configStub.closeoutURI = "http://service/closeouts";
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const closeoutService = TestBed.get(CloseoutService);

      closeoutService.getTotalLabor('abc').subscribe((success)=>{}, (error)=>{});

      const req = httpTestingController.expectOne("http://service/closeouts/labor/completelabor/abc").error(new ErrorEvent('network error'))
      expect(req).toBeFalsy();
    });

  });
});
