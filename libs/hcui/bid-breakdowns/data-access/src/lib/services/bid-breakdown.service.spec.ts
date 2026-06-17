import { TestBed } from '@angular/core/testing';
import { BidBreakdown, BidBreakdownDefinition, CalculationStatus } from '@hcworkspace/hcui/bid-breakdowns/model';
import { BidBreakdownService } from './bid-breakdown.service';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { MockService } from 'ng-mocks';
import { signal } from '@angular/core';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CLOSEOUT_CONFIG_BASE_URI } from '@hcworkspace/hcui/closeout/tokens';

describe('BidBreakdownService', () => {
  let service: BidBreakdownService;
  let estimatesApi: EstimatesApi;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    estimatesApi = MockService(EstimatesApi);
    estimatesApi.selectedEstimateId = signal('estimate1');

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
      ],
      providers: [
        BidBreakdownService,
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: CLOSEOUT_CONFIG_BASE_URI, useFactory: () => 'http://service/closeout' },
      ],
    });

    service = TestBed.inject(BidBreakdownService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getBidBreakdownDefinitions()', () => {
    it('should return an observable of bid breakdown items', () => {
      let result: BidBreakdownDefinition[] | undefined;
      const items: BidBreakdownDefinition[] = [
        {
          id: 'bd-1',
          estimateId: 'estimate1',
          name: 'Breakdown 1',
          groupedBy: ['Phase'],
          roundTotal: 0,
          autoAllocationMethod: 'None',
        },
        {
          id: 'bd-2',
          estimateId: 'estimate1',
          name: 'Breakdown 2',
          groupedBy: ['System'],
          roundTotal: 100,
          autoAllocationMethod: 'Labour',
        },
        {
          id: 'bd-3',
          estimateId: 'estimate1',
          name: 'Breakdown 3',
          groupedBy: ['Material'],
          roundTotal: 250,
          autoAllocationMethod: 'Material',
        },
      ];

      service.getBidBreakdownDefinitions().subscribe((data: BidBreakdownDefinition[]) => {
        result = data;
      });

      const req = httpMock.expectOne({
        url: `http://service/closeout/bidbreakdowndefinition/estimate1`,
        method: 'GET',
      });
      req.flush(items);

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
      expect(result).toHaveLength(3);
      expect(result).toEqual(items);
    });
  });

  describe('getBidBreakdowns()', () => {
    it('should return an observable of bid breakdown for a given definition id', () => {
      let result: BidBreakdown[] | undefined;
      const bidBreakdown: BidBreakdown[] = [
        {
          id: 'bb-1',
          description: 'Phase A',
        },
      ];

      service.getBidBreakdowns('def-1').subscribe((data: BidBreakdown[]) => {
        result = data;
      });

      const req = httpMock.expectOne({
        url: `http://service/closeout/bidbreakdown?estimateId=estimate1&bidBreakdownDefinitionId=def-1`,
        method: 'GET',
      });
      req.flush(bidBreakdown);

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
      expect(result).toHaveLength(1);
      expect(result).toEqual(bidBreakdown);
    });

    it('should return an empty array when no bid breakdowns exist', () => {
      let result: BidBreakdown[] | undefined;

      service.getBidBreakdowns('def-empty').subscribe((data: BidBreakdown[]) => {
        result = data;
      });

      const req = httpMock.expectOne({
        url: `http://service/closeout/bidbreakdown?estimateId=estimate1&bidBreakdownDefinitionId=def-empty`,
        method: 'GET',
      });
      req.flush([] as BidBreakdown[]);

      expect(result).toBeDefined();
      expect(result).toHaveLength(0);
    });
  });

  describe('forceCalculation()', () => {
    it('should POST to force-calculation with the current estimateId', () => {
      let result: BidBreakdown[] | undefined;
      const mockResponse: BidBreakdown[] = [{ id: 'bb-1', description: 'Phase A' }];

      service.forceCalculation().subscribe((data) => {
        result = data;
      });

      const req = httpMock.expectOne({
        url: `http://service/closeout/bidbreakdown/force-calculation`,
        method: 'POST',
      });
      expect(req.request.body).toEqual({ estimateId: 'estimate1' });
      req.flush(mockResponse);

      expect(result).toEqual(mockResponse);
    });
  });

  describe('getCalculationStatus()', () => {
    it('should GET the saga status for the current estimateId', () => {
      let result: CalculationStatus | undefined;
      const mockStatus: CalculationStatus = { estimateId: 'estimate1', currentState: 'Completed' };

      service.getCalculationStatus().subscribe((data) => {
        result = data;
      });

      const req = httpMock.expectOne({
        url: `http://service/closeout/bidbreakdown/calculation-status?estimateId=estimate1`,
        method: 'GET',
      });
      req.flush(mockStatus);

      expect(result).toEqual(mockStatus);
    });
  });
});
