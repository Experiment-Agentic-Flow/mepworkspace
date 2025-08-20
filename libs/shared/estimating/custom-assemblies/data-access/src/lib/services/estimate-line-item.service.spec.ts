import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { EstimateLineItemService } from './estimate-line-item.service';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/shared/estimating/custom-assemblies/tokens';

describe('EstimateLineItemService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        EstimateLineItemService,
        { provide: ESTIMATE_LINE_ITEM_BASE_URI, useFactory: () => 'http://estimatelineitem.service' },
      ],
    });
  });

  it('should be created', () => {
    const estimateLineItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    expect(estimateLineItemService).toBeTruthy();
  });

  describe('getTakeOffCount', () => {
    it('should call the specified URI with selected estimateId and itemId', () => {
      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(EstimateLineItemService);
      const emits = [];
      subject.getTakeOffCount('estimateId', 'itemId').subscribe((response) => emits.push(response));
      const testRequest = httpTestingController.expectOne(`${estimateLineItemURI}/v2/estimatelineitem/takeoff-count/estimateId/itemId`);
      testRequest.flush(1);

      expect(testRequest.request.method).toEqual('GET');
      expect(emits[0]).toEqual(1);
    });
  });
});
