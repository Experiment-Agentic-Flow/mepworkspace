import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import { CLOSEOUT_CONFIG_BASE_URI } from '@hcworkspace/hcui/closeout/tokens';
import { CloseoutQuotesService } from './closeout-quotes.service';

describe('CloseoutQuotesService', () => {
  let httpTestingController: HttpTestingController;
  let closeoutQuotesService: any;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        CloseoutQuotesService,
        { provide: CLOSEOUT_CONFIG_BASE_URI, useFactory: () => 'http://service/closeouts' },
        { provide: ESTIMATE_LINE_ITEM_BASE_URI, useFactory: () => 'http://estimatelineitem.service' },
      ],
    });

    httpTestingController = TestBed.inject(HttpTestingController);
    closeoutQuotesService = TestBed.inject(CloseoutQuotesService);
  });

  it('should be created', () => {
    const service: CloseoutQuotesService = TestBed.inject(CloseoutQuotesService);
    expect(service).toBeTruthy();
  });

  // QUOTES
  describe('getQuotes()', () => {
    it('should get quotes', () => {
      closeoutQuotesService.getQuotes('estimateId').subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/quotes/estimateId');
      expect(req.request.method).toEqual('GET');
    });
  });

  describe('createQuote()', () => {
    it('should create the quote', () => {
      closeoutQuotesService.createQuote({}).subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/quotes');
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('updateQuoteCost()', () => {
    it('should update the quote cost', () => {
      closeoutQuotesService.updateQuoteCost('estimateId', 'quoteId', 100).subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/quotes/quote');
      expect(req.request.method).toEqual('PATCH');
      expect(req.request.body).toEqual({ EstimateId: 'estimateId', Id: 'quoteId', Cost: 100 });
    });
  });

  describe('updateTaxCost()', () => {
    it('should update the quote tax', () => {
      closeoutQuotesService.updateQuoteTax('estimateId', 'quoteId', 100).subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/quotes/quote');
      expect(req.request.method).toEqual('PATCH');
      expect(req.request.body).toEqual({ EstimateId: 'estimateId', Id: 'quoteId', Tax: 100 });
    });
  });

  describe('updateQuoteDetails()', () => {
    it('should update the quote details', () => {
      closeoutQuotesService.updateQuoteDetails('quoteId', 'desc', 'supplier').subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/quotes/details');
      expect(req.request.method).toEqual('PATCH');
      expect(req.request.body).toEqual({ Id: 'quoteId', Description: 'desc', Supplier: 'supplier' });
    });
  });

  describe('updateMarkupCost()', () => {
    it('should update the quote markup', () => {
      closeoutQuotesService.updateQuoteMarkup('estimateId', 'quoteId', 100).subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/quotes/quote');
      expect(req.request.method).toEqual('PATCH');
      expect(req.request.body).toEqual({ EstimateId: 'estimateId', Id: 'quoteId', Markup: 100 });
    });
  });

  describe('updateOverheadCost()', () => {
    it('should update the quote overhead', () => {
      closeoutQuotesService.updateQuoteOverhead('estimateId', 'quoteId', 100).subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/quotes/quote');
      expect(req.request.method).toEqual('PATCH');
      expect(req.request.body).toEqual({ EstimateId: 'estimateId', Id: 'quoteId', Overhead: 100 });
    });
  });

  describe('updateQuoteCostAdjustment()', () => {
    it('should update the quote cost adjustment by percent', () => {
      closeoutQuotesService.updateQuoteCostAdjustment('estimateId', 'quoteId', 15).subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/quotes/quote');
      expect(req.request.method).toEqual('PATCH');
      expect(req.request.body).toEqual({
        EstimateId: 'estimateId',
        Id: 'quoteId',
        CostAdjPercent: 15,
        CostAdjAmount: undefined,
      });
    });

    it('should update the quote cost adjustment by amount', () => {
      closeoutQuotesService.updateQuoteCostAdjustment('estimateId', 'quoteId', undefined, 75).subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/quotes/quote');
      expect(req.request.method).toEqual('PATCH');
      expect(req.request.body).toEqual({
        EstimateId: 'estimateId',
        Id: 'quoteId',
        CostAdjPercent: undefined,
        CostAdjAmount: 75,
      });
    });
  });

  describe('deleteQuote()', () => {
    it('should delete the quote', () => {
      const estimateId = 'estimateId123';
      const quoteId = 'quoteId456';

      closeoutQuotesService.deleteQuote(estimateId, quoteId).subscribe();

      const req = httpTestingController.expectOne(`http://service/closeouts/quotes/${estimateId}/${quoteId}`);
      expect(req.request.method).toEqual('DELETE');
    });
  });
});
