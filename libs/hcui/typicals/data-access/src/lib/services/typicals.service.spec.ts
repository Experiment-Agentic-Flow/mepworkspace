import { fakeAsync, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TypicalsService } from './typicals.service';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';

describe('TypicalsService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [TypicalsService, { provide: ESTIMATE_LINE_ITEM_BASE_URI, useValue: 'http://estimate-line-item.com' }],
    })
  );

  it('should be created', () => {
    const service: TypicalsService = TestBed.inject(TypicalsService);
    expect(service).toBeTruthy();
  });

  it('should emit a true response when successfully fetched from API endpoint', fakeAsync(() => {
    const estimateLineItemURI = 'http://estimate-line-item.com';
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: TypicalsService = TestBed.inject(TypicalsService);

    let response = [];
    subject.createTypical({ estimateId: '10', name: 'name' }).subscribe((r) => response.push(r));

    const req = httpTestingController.expectOne(`${estimateLineItemURI}/typicals`);
    req.flush(true);

    expect(response[0]).toBeDefined();
    expect(response[0]).toEqual(true);
    expect(req.request.method).toEqual('POST');
  }));
});
