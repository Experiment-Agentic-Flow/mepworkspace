import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import {
  EstimateLineItemSummaryService,
  QuoteCreateRequestModel,
  StateService,
} from '@hcworkspace/hcui/takeoff/summary/data-access';
import { SummaryGridQuotesService } from './summary-grid-quotes.service';

describe('SummaryGridQuotesService', () => {
  let service: SummaryGridQuotesService;
  let stateService: jest.Mocked<StateService>;
  let estimateLineItemSummaryService: jest.Mocked<EstimateLineItemSummaryService>;

  const mockUser = {
    name: 'John Doe',
    email: 'john.doe@example.com',
    token: 'mock-token',
  };

  const mockCustomer = {
    accountName: 'Test Customer',
    id: 'customer-123',
  };

  const mockEstimate = {
    id: 'estimate-123',
    name: 'Test Estimate',
    estimateid: 'EST-001',
  };

  beforeEach(() => {
    const stateServiceStub = {
      sessionToken$: of(mockUser),
      customer$: of(mockCustomer),
      selectedEstimate$: of(mockEstimate),
    };

    const estimateLineItemSummaryServiceStub = {
      createAndSendQuote: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        SummaryGridQuotesService,
        { provide: StateService, useValue: stateServiceStub },
        { provide: EstimateLineItemSummaryService, useValue: estimateLineItemSummaryServiceStub },
      ],
    });

    service = TestBed.inject(SummaryGridQuotesService);
    stateService = TestBed.inject(StateService) as jest.Mocked<StateService>;
    estimateLineItemSummaryService = TestBed.inject(
      EstimateLineItemSummaryService
    ) as jest.Mocked<EstimateLineItemSummaryService>;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(service).toBeTruthy();
  });

  describe('initializeNewQuoteModel', () => {
    it('should create a new quote model with user information and default values', (done) => {
      service.initializeNewQuoteModel().subscribe((result) => {
        expect(result).toEqual({
          subject: '',
          fromName: 'John Doe',
          fromAddress: 'john.doe@example.com',
          vendors: [{ vendorName: '', vendorEmail: '' }],
          htmlContent: null,
          attachments: [],
        });
        done();
      });
    });
  });

  describe('createAndSendQuote', () => {
    const mockItemIds = ['item-1', 'item-2', 'item-3'];
    const mockSendQuoteModel = {
      subject: 'Quote Request',
      fromName: 'John Doe',
      fromAddress: 'john.doe@example.com',
      vendors: [
        { vendorName: 'Vendor A', vendorEmail: 'vendorA@example.com' },
        { vendorName: 'Vendor B', vendorEmail: 'vendorB@example.com' },
      ],
      htmlContent: '<p>Quote content</p>',
      attachments: ['attachment1.pdf', 'attachment2.pdf'],
    };

    it('should create and send a quote successfully', (done) => {
      estimateLineItemSummaryService.createAndSendQuote.mockReturnValue(of('quote-123'));

      service.createAndSendQuote(mockItemIds, mockSendQuoteModel).subscribe((quoteId) => {
        expect(quoteId).toBe('quote-123');
        expect(estimateLineItemSummaryService.createAndSendQuote).toHaveBeenCalledTimes(1);
        done();
      });
    });

    it('should map sendQuoteModel to QuoteCreateRequestModel correctly', (done) => {
      estimateLineItemSummaryService.createAndSendQuote.mockReturnValue(of('quote-123'));

      service.createAndSendQuote(mockItemIds, mockSendQuoteModel).subscribe(() => {
        const expectedQuoteCreateRequest: QuoteCreateRequestModel = {
          attachments: mockSendQuoteModel.attachments as any,
          customerName: mockCustomer.accountName,
          isSplitPriceLabourUnitEnabled: true,
          estimateId: mockEstimate.id,
          estimateLineItemIds: mockItemIds,
          estimateName: mockEstimate.name,
          estimateNumber: mockEstimate.estimateid,
          fromAddress: mockSendQuoteModel.fromAddress,
          fromName: mockSendQuoteModel.fromName,
          htmlContent: mockSendQuoteModel.htmlContent,
          quoteName: mockSendQuoteModel.subject,
          suppliers: [
            { supplierName: 'Vendor A', supplierEmail: 'vendorA@example.com' },
            { supplierName: 'Vendor B', supplierEmail: 'vendorB@example.com' },
          ],
        };

        expect(estimateLineItemSummaryService.createAndSendQuote).toHaveBeenCalledWith(expectedQuoteCreateRequest);
        done();
      });
    });

    it('should include customer name from customer$', (done) => {
      estimateLineItemSummaryService.createAndSendQuote.mockReturnValue(of('quote-123'));

      service.createAndSendQuote(mockItemIds, mockSendQuoteModel).subscribe(() => {
        const callArgs = estimateLineItemSummaryService.createAndSendQuote.mock.calls[0][0];
        expect(callArgs.customerName).toBe('Test Customer');
        done();
      });
    });

    it('should include estimate information from selectedEstimate$', (done) => {
      estimateLineItemSummaryService.createAndSendQuote.mockReturnValue(of('quote-123'));

      service.createAndSendQuote(mockItemIds, mockSendQuoteModel).subscribe(() => {
        const callArgs = estimateLineItemSummaryService.createAndSendQuote.mock.calls[0][0];
        expect(callArgs.estimateId).toBe('estimate-123');
        expect(callArgs.estimateName).toBe('Test Estimate');
        expect(callArgs.estimateNumber).toBe('EST-001');
        done();
      });
    });

    it('should include all item IDs', (done) => {
      estimateLineItemSummaryService.createAndSendQuote.mockReturnValue(of('quote-123'));

      service.createAndSendQuote(mockItemIds, mockSendQuoteModel).subscribe(() => {
        const callArgs = estimateLineItemSummaryService.createAndSendQuote.mock.calls[0][0];
        expect(callArgs.estimateLineItemIds).toEqual(mockItemIds);
        expect(callArgs.estimateLineItemIds).toHaveLength(3);
        done();
      });
    });
  });
});
