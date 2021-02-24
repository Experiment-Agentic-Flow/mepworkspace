import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CloseoutConfig } from '../config/closeoutConfig';
import { CloseoutBasedLineItemService } from './closeout-based-line-item.service';

describe('CloseoutBasedLineItemService', () => {
  let closeoutBasedLineItemService: CloseoutBasedLineItemService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule
      ],
      providers: [
        CloseoutBasedLineItemService,
        { provide: CloseoutConfig, useValue: {} }
      ]
    })

    httpTestingController = TestBed.inject(HttpTestingController);
    closeoutBasedLineItemService = TestBed.inject(CloseoutBasedLineItemService);
  });

  it('should be created', () => {
    expect(closeoutBasedLineItemService).toBeTruthy();
  });

  describe('getTotalLabor()', () => {
    it('should get total labor', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.estimateLineItemURI = "http://service/closeouts";

      closeoutBasedLineItemService.getTotalLabor('est1').subscribe();

      const req = httpTestingController.expectOne("http://service/closeouts/labor/completelabor/est1");
      expect(req.request.method).toEqual('GET');
    });

    it('should error on total labor', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.estimateLineItemURI = "http://service/closeouts";

      closeoutBasedLineItemService.getTotalLabor('est1').subscribe((success) => { }, (error) => { });

      const req = httpTestingController.expectOne("http://service/closeouts/labor/completelabor/est1").error(new ErrorEvent('network error'))
      expect(req).toBeFalsy();
    });
  });
});
